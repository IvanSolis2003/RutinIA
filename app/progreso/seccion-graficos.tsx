import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { contarPorSemana, ultimasSemanas } from "@/lib/resumen";
import GraficoBarras from "./grafico-barras";
import GraficoLinea, { type Punto } from "./grafico-linea";

const SEMANAS = 8;
const MINIMO_PARA_CURVA = 2;
const MAXIMO_EJERCICIOS = 4;

function fechaCorta(fecha: Date): string {
  return `${fecha.getDate()}/${fecha.getMonth() + 1}`;
}

export default async function SeccionGraficos({ userId }: { userId: string }) {
  const [sesiones, fotos, registros] = await Promise.all([
    prisma.workoutSession.findMany({
      where: { userId, completed: true },
      select: { date: true },
      orderBy: { date: "asc" },
    }),
    prisma.progressPhoto.findMany({
      where: { userId, weightKg: { not: null } },
      select: { takenAt: true, weightKg: true },
      orderBy: { takenAt: "asc" },
    }),
    prisma.exerciseLog.findMany({
      where: { session: { userId } },
      select: {
        exerciseId: true,
        repsDone: true,
        setsDone: true,
        kgUsed: true,
        session: { select: { date: true } },
      },
      orderBy: { session: { date: "asc" } },
    }),
  ]);

  const semanas = ultimasSemanas(SEMANAS);
  const porSemana = contarPorSemana(sesiones.map((s) => s.date), semanas);
  const hayEntrenamientos = porSemana.some((c) => c > 0);

  const pesoCorporal: Punto[] = fotos.map((f) => ({
    etiqueta: fechaCorta(f.takenAt),
    valor: f.weightKg!,
  }));

  const porEjercicio = new Map<string, typeof registros>();
  for (const registro of registros) {
    porEjercicio.set(registro.exerciseId, [...(porEjercicio.get(registro.exerciseId) ?? []), registro]);
  }

  const candidatos = [...porEjercicio.entries()]
    .filter(([, lista]) => lista.length >= MINIMO_PARA_CURVA)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, MAXIMO_EJERCICIOS);

  const nombres = new Map(
    (
      await prisma.exercise.findMany({
        where: { id: { in: candidatos.map(([id]) => id) } },
        select: { id: true, name: true },
      })
    ).map((e) => [e.id, e.name])
  );

  const curvas = candidatos.map(([exerciseId, lista]) => {
    const conPeso = lista.some((r) => r.kgUsed !== null && r.kgUsed > 0);

    return {
      nombre: nombres.get(exerciseId) ?? "Ejercicio",
      unidad: conPeso ? "kg" : "reps",
      puntos: lista.map((r) => ({
        etiqueta: fechaCorta(r.session.date),
        valor: conPeso ? (r.kgUsed ?? 0) : r.repsDone,
      })) as Punto[],
    };
  });

  if (!hayEntrenamientos && pesoCorporal.length < 2) {
    return (
      <Card>
        <CardContent>
          <Stack spacing={1}>
            <Typography variant="h2">Tu evolucion</Typography>
            <Typography variant="body2" color="text.secondary">
              Todavia no hay nada que graficar. Registra un par de
              entrenamientos y sacate fotos con tu peso: cuando haya dos
              mediciones, aqui vas a ver como progresas.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Stack spacing={2.5}>
          <Typography variant="h2">Tu evolucion</Typography>

          {hayEntrenamientos && (
            <GraficoBarras
              titulo="Entrenamientos por semana"
              subtitulo={`Ultimas ${SEMANAS} semanas`}
              barras={semanas.map((s, i) => ({ etiqueta: s.etiqueta, valor: porSemana[i] }))}
              unidad="dias"
            />
          )}

          {pesoCorporal.length >= 2 && (
            <>
              <Divider />
              <GraficoLinea
                titulo="Tu peso"
                subtitulo="Registrado con cada foto de progreso"
                puntos={pesoCorporal}
                unidad="kg"
              />
            </>
          )}

          {curvas.map((curva) => (
            <Stack key={curva.nombre} spacing={2.5}>
              <Divider />
              <GraficoLinea
                titulo={curva.nombre}
                subtitulo={curva.unidad === "kg" ? "Carga por sesion" : "Repeticiones por sesion"}
                puntos={curva.puntos}
                unidad={curva.unidad}
              />
            </Stack>
          ))}

          {hayEntrenamientos && curvas.length === 0 && (
            <Typography variant="caption" color="text.secondary">
              Cuando repitas un ejercicio en dos sesiones, aqui va a aparecer su
              curva de carga.
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
