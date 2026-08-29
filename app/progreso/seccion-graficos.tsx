import Alert from "@mui/material/Alert";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { contarPorSemana, ultimasSemanas } from "@/lib/resumen";
import { fuerzaDeSerie, mejorFuerza, rotularVariacion, variacion } from "@/lib/fuerza";
import { agruparSerie } from "@/lib/series";
import { contarVolumen, detectarDesbalance, rotularDesbalance } from "@/lib/volumen";
import EstadoVacio from "../estado-vacio";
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
        sessionId: true,
        repsDone: true,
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

  // Cada fila es una serie. Las juntamos por sesion para que un dia de
  // entrenamiento sea un punto del grafico y no cuatro.
  const porEjercicioYSesion = new Map<string, Map<string, typeof registros>>();
  for (const registro of registros) {
    const sesiones = porEjercicioYSesion.get(registro.exerciseId) ?? new Map();
    sesiones.set(registro.sessionId, [...(sesiones.get(registro.sessionId) ?? []), registro]);
    porEjercicioYSesion.set(registro.exerciseId, sesiones);
  }

  type PorSesion = { fecha: Date; repsDone: number; kgUsed: number | null };

  const porEjercicio = new Map<string, PorSesion[]>();
  for (const [exerciseId, sesiones] of porEjercicioYSesion) {
    porEjercicio.set(
      exerciseId,
      [...sesiones.values()].map((series) => ({
        fecha: series[0].session.date,
        ...agruparSerie(series),
      }))
    );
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
    // La carga cruda miente: 4x10 con 20 kg y 4x5 con 20 kg dibujan el mismo
    // punto. La fuerza estimada incorpora las repeticiones.
    const conFuerza = lista
      .map((r) => ({ fecha: r.fecha, fuerza: fuerzaDeSerie(r) }))
      .filter((p): p is { fecha: Date; fuerza: number } => p.fuerza !== null);

    const usaFuerza = conFuerza.length >= MINIMO_PARA_CURVA;

    return {
      nombre: nombres.get(exerciseId) ?? "Ejercicio",
      unidad: usaFuerza ? "kg" : "reps",
      subtitulo: usaFuerza ? "Fuerza estimada por sesion" : "Repeticiones por sesion",
      puntos: (usaFuerza
        ? conFuerza.map((p) => ({ etiqueta: fechaCorta(p.fecha), valor: p.fuerza }))
        : lista.map((r) => ({ etiqueta: fechaCorta(r.fecha), valor: r.repsDone }))) as Punto[],
    };
  });

  // Volumen por grupo muscular: series hechas, no prescritas. ExerciseLog no
  // tiene relacion con Exercise, asi que el grupo se busca aparte.
  const gruposPorEjercicio = new Map(
    (
      await prisma.exercise.findMany({
        where: { id: { in: [...new Set(registros.map((r) => r.exerciseId))] } },
        select: { id: true, muscleGroup: true },
      })
    ).map((e) => [e.id, e.muscleGroup])
  );

  const volumen = contarVolumen(
    registros.map((r) => ({
      muscleGroup: gruposPorEjercicio.get(r.exerciseId) ?? "otro",
      series: 1,
    }))
  );

  const desbalance = detectarDesbalance(volumen);
  const haySeries = volumen.some((v) => v.series > 0);

  const marcas = candidatos
    .map(([exerciseId, lista]) => {
      const series = lista.map((r) => ({ repsDone: r.repsDone, kgUsed: r.kgUsed }));
      const mejor = mejorFuerza(series);
      if (mejor === null) return null;

      const primera = fuerzaDeSerie(series[0]);

      return {
        nombre: nombres.get(exerciseId) ?? "Ejercicio",
        mejor,
        cambio: primera !== null && primera !== mejor ? variacion(primera, mejor) : null,
      };
    })
    .filter((m): m is { nombre: string; mejor: number; cambio: number | null } => m !== null)
    .sort((a, b) => b.mejor - a.mejor);

  if (!hayEntrenamientos && pesoCorporal.length < 2) {
    return (
      <EstadoVacio
        icono="grafico"
        titulo="Todavia no hay nada que graficar"
        texto="Registra un par de entrenamientos y sacate fotos con tu peso. Cuando haya dos mediciones vas a ver aqui como progresas."
      />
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

          {haySeries && (
            <>
              <Divider />
              <GraficoBarras
                titulo="Volumen por grupo muscular"
                subtitulo="Series que registraste, de todas tus sesiones"
                barras={volumen.map((v) => ({ etiqueta: v.grupo, valor: v.series }))}
                unidad="series"
              />
              {desbalance && (
                <Alert severity="info">
                  {rotularDesbalance(desbalance)} Puedes emparejarlo cambiando algun
                  ejercicio o eligiendo mas dias de entrenamiento.
                </Alert>
              )}
            </>
          )}

          {marcas.length > 0 && (
            <>
              <Divider />
              <Stack spacing={1.25}>
                <Stack spacing={0.25}>
                  <Typography variant="subtitle2">Tu fuerza</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Lo que estimamos que levantarias una sola vez, a partir de lo
                    que registraste
                  </Typography>
                </Stack>

                {marcas.map((marca) => (
                  <Stack
                    key={marca.nombre}
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "baseline", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2" sx={{ minWidth: 0 }} noWrap>
                      {marca.nombre}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "baseline", flexShrink: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                        {marca.mejor} kg
                      </Typography>
                      {marca.cambio !== null && (
                        <Typography
                          variant="caption"
                          sx={{ color: marca.cambio >= 0 ? "success.main" : "text.secondary" }}
                        >
                          {rotularVariacion(marca.cambio)}
                        </Typography>
                      )}
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            </>
          )}

          {curvas.map((curva) => (
            <Stack key={curva.nombre} spacing={2.5}>
              <Divider />
              <GraficoLinea
                titulo={curva.nombre}
                subtitulo={curva.subtitulo}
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
