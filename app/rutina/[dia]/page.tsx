import { notFound, redirect } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { detectarEstancamiento, type RegistroHistorico } from "@/lib/progresion";
import { descansoDe } from "@/lib/descanso";
import { comoMedida } from "@/lib/medidas";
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
    redirect("/entrar");
  }

  const yo = await prisma.user.findUnique({ where: { id: userId }, select: { goal: true } });

  const rutina = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: {
      exercises: {
        where: { dayOfWeek },
        include: { exercise: { select: { name: true, muscleGroup: true, imageUrl: true, tipoMedida: true } } },
      },
    },
  });

  if (!rutina || rutina.exercises.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1">
            {NOMBRE_DIA[dayOfWeek]}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Este dia no tiene ejercicios en tu rutina activa.
          </Typography>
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
      imagen: ejercicio.exercise.imageUrl,
      targetSets: ejercicio.targetSets,
      targetReps: ejercicio.targetReps,
      tipoMedida: comoMedida(ejercicio.exercise.tipoMedida),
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
          <Typography variant="h1">
            {NOMBRE_DIA[dayOfWeek]}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Anota lo que hiciste en cada ejercicio. Con eso ajustamos tus
            objetivos para la proxima.
          </Typography>
        </Stack>
        <FormularioSesion
          dayOfWeek={dayOfWeek}
          ejercicios={ejercicios}
          descanso={descansoDe(yo?.goal ?? "")}
        />
      </Stack>
    </Container>
  );
}
