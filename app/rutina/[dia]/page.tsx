import { notFound } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { detectarEstancamiento, type RegistroHistorico } from "@/lib/progresion";
import BotonEnlace from "../../boton-enlace";
import FormularioSesion from "./formulario-sesion";

export const dynamic = "force-dynamic";

const NOMBRE_DIA: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miercoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sabado",
  7: "Domingo",
};

export default async function SesionPage({ params }: PageProps<"/rutina/[dia]">) {
  const { dia } = await params;
  const dayOfWeek = Number.parseInt(dia, 10);

  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 1 || dayOfWeek > 7) {
    notFound();
  }

  const userId = await obtenerUsuarioId();

  if (!userId) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            {NOMBRE_DIA[dayOfWeek]}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Necesitamos tus datos antes de registrar un entrenamiento.
          </Typography>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Ir al onboarding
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
        where: { dayOfWeek },
        include: { exercise: { select: { name: true, muscleGroup: true } } },
      },
    },
  });

  if (!rutina || rutina.exercises.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            {NOMBRE_DIA[dayOfWeek]}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Este dia no tiene ejercicios en tu rutina activa.
          </Typography>
          <BotonEnlace href="/rutina" variant="contained" fullWidth>
            Volver a la rutina
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const exerciseIds = rutina.exercises.map((e) => e.exerciseId);

  const logs = await prisma.exerciseLog.findMany({
    where: { exerciseId: { in: exerciseIds }, session: { userId } },
    select: {
      exerciseId: true,
      setsDone: true,
      repsDone: true,
      kgUsed: true,
      session: { select: { date: true } },
    },
    orderBy: { session: { date: "desc" } },
  });

  const historialPorEjercicio = new Map<string, RegistroHistorico[]>();

  for (const log of logs) {
    const actual = historialPorEjercicio.get(log.exerciseId) ?? [];
    actual.push({ setsDone: log.setsDone, repsDone: log.repsDone, kgUsed: log.kgUsed });
    historialPorEjercicio.set(log.exerciseId, actual);
  }

  const ejercicios = rutina.exercises.map((ejercicio) => {
    const historial = historialPorEjercicio.get(ejercicio.exerciseId) ?? [];
    const ultimo = historial[0] ?? null;

    return {
      id: ejercicio.id,
      nombre: ejercicio.exercise.name,
      grupo: ejercicio.exercise.muscleGroup,
      targetSets: ejercicio.targetSets,
      targetReps: ejercicio.targetReps,
      targetKg: ejercicio.targetKg,
      estancado: detectarEstancamiento(historial),
      ultimo: ultimo
        ? { setsDone: ultimo.setsDone, repsDone: ultimo.repsDone, kgUsed: ultimo.kgUsed }
        : null,
    };
  });

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1" color="primary">
            {NOMBRE_DIA[dayOfWeek]}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Anota lo que hiciste en cada ejercicio. Con eso ajustamos tus
            objetivos para la proxima.
          </Typography>
        </Stack>
        <FormularioSesion dayOfWeek={dayOfWeek} ejercicios={ejercicios} />
      </Stack>
    </Container>
  );
}
