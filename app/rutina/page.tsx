import { redirect } from "next/navigation";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { detectarEstancamiento } from "@/lib/progresion";
import { historialDeSeries } from "@/lib/series";
import { calcularRecuperacion } from "@/lib/recuperacion";
import { tieneEquipamiento } from "@/lib/perfil";
import BotonEnlace from "../boton-enlace";
import BotonGenerar from "./boton-generar";
import PanelRecuperacion from "./panel-recuperacion";
import FilaEjercicio from "./fila-ejercicio";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tu rutina — RutinIA",
};

const NOMBRE_DIA: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miercoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sabado",
  7: "Domingo",
};

export default async function RutinaPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  if (!(await tieneEquipamiento(userId))) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1">
            Tu rutina
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Antes de armarla necesitamos saber tu nivel, tu objetivo y con que
            equipamiento cuentas. Son tres pasos rapidos.
          </Typography>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Completar mi perfil
          </BotonEnlace>
          <BotonEnlace href="/perfil/equipamiento" variant="outlined" fullWidth>
            Solo elegir mi equipamiento
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const rutina = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: {
      exercises: {
        orderBy: [{ dayOfWeek: "asc" }],
        include: {
          exercise: {
            select: {
              name: true,
              muscleGroup: true,
              imageUrl: true,
              tipoMedida: true,
              description: true,
            },
          },
        },
      },
    },
  });

  if (!rutina || rutina.exercises.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1">
            Tu rutina
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Todavia no armamos tu rutina de la semana.
          </Typography>
          <BotonGenerar etiqueta="Generar mi rutina" />
        </Stack>
      </Container>
    );
  }

  const logs = await prisma.exerciseLog.findMany({
    where: {
      exerciseId: { in: rutina.exercises.map((e) => e.exerciseId) },
      session: { userId },
    },
    select: {
      exerciseId: true,
      sessionId: true,
      repsDone: true,
      kgUsed: true,
    },
    orderBy: { session: { date: "desc" } },
  });

  const historialPorEjercicio = historialDeSeries(logs);

  // Para la recuperacion necesitamos todo el historial con fechas, no solo los
  // ejercicios de la rutina actual.
  const conFecha = await prisma.exerciseLog.findMany({
    where: { session: { userId } },
    select: { exerciseId: true, session: { select: { date: true } } },
    orderBy: { session: { date: "desc" } },
    take: 500,
  });

  const gruposDeLogs = new Map(
    (
      await prisma.exercise.findMany({
        where: { id: { in: [...new Set(conFecha.map((l) => l.exerciseId))] } },
        select: { id: true, muscleGroup: true },
      })
    ).map((e) => [e.id, e.muscleGroup])
  );

  const recuperacion = calcularRecuperacion(
    conFecha
      .map((l) => ({ grupo: gruposDeLogs.get(l.exerciseId), fecha: l.session.date }))
      .filter((t): t is { grupo: string; fecha: Date } => t.grupo !== undefined)
  );

  const sesionesHechas = await prisma.workoutSession.count({
    where: { userId, routineId: rutina.id, completed: true },
  });

  const porDia = new Map<number, typeof rutina.exercises>();

  for (const ejercicio of rutina.exercises) {
    const actual = porDia.get(ejercicio.dayOfWeek) ?? [];
    actual.push(ejercicio);
    porDia.set(ejercicio.dayOfWeek, actual);
  }

  const dias = [...porDia.keys()].sort((a, b) => a - b);

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1">
            Tu rutina
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Semana del {rutina.weekStart.toLocaleDateString("es-CL")} ·{" "}
            {dias.length} dias de entrenamiento · {sesionesHechas}{" "}
            {sesionesHechas === 1 ? "sesion registrada" : "sesiones registradas"}
          </Typography>
        </Stack>

        <PanelRecuperacion recuperacion={recuperacion} />

        {dias.map((dia) => (
          <Card key={dia}>
            <CardContent>
              <Typography variant="h2" gutterBottom>
                {NOMBRE_DIA[dia]}
              </Typography>
              <Stack spacing={1.5} sx={{ "& > :not(:last-child)": { borderBottom: "1px solid", borderColor: "divider", pb: 1 } }}>
                {porDia.get(dia)!.map((ejercicio) => {
                  const estancado = detectarEstancamiento(
                    historialPorEjercicio.get(ejercicio.exerciseId) ?? []
                  );

                  return (
                    <FilaEjercicio
                      key={ejercicio.id}
                      id={ejercicio.id}
                      nombre={ejercicio.exercise.name}
                      grupo={ejercicio.exercise.muscleGroup}
                      imagen={ejercicio.exercise.imageUrl}
                      descripcion={ejercicio.exercise.description}
                      tipoMedida={ejercicio.exercise.tipoMedida}
                      targetSets={ejercicio.targetSets}
                      targetReps={ejercicio.targetReps}
                      targetKg={ejercicio.targetKg}
                      estancado={estancado}
                    />
                  );
                })}
              </Stack>
              <BotonEnlace
                href={`/rutina/${dia}`}
                variant="contained"
                fullWidth
                sx={{ mt: 2.5 }}
              >
                Entrenar
              </BotonEnlace>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Container>
  );
}
