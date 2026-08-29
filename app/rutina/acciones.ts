"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirUsuarioId } from "@/lib/sesion";
import { EQUIPO_PESO_CORPORAL } from "@/lib/opciones";
import { generarPlan, inicioDeSemana, type EjercicioDisponible } from "@/lib/motor-rutinas";
import { calcularRecuperacion, gruposPorFrescura } from "@/lib/recuperacion";

export type Resultado = { ok: true } | { ok: false; error: string };

export async function generarRutina(soloPesoCorporal = false): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      level: true,
      goal: true,
      diasEntrenamiento: true,
      minutosPorSesion: true,
      equipment: { select: { equipmentId: true } },
    },
  });

  if (!usuario) {
    return { ok: false, error: "No encontramos tu perfil." };
  }

  const equipmentIds = usuario.equipment.map((e) => e.equipmentId);

  if (!soloPesoCorporal && equipmentIds.length === 0) {
    return { ok: false, error: "Primero elige tu equipamiento en el onboarding." };
  }

  const filtroEquipo = soloPesoCorporal
    ? { equipment: { name: EQUIPO_PESO_CORPORAL } }
    : { equipmentId: { in: equipmentIds } };

  const logs = await prisma.exerciseLog.findMany({
    where: { session: { userId } },
    select: { exerciseId: true, session: { select: { date: true } } },
    orderBy: { session: { date: "desc" } },
    take: 500,
  });

  const gruposDeLogs = new Map(
    (
      await prisma.exercise.findMany({
        where: { id: { in: [...new Set(logs.map((l) => l.exerciseId))] } },
        select: { id: true, muscleGroup: true },
      })
    ).map((e) => [e.id, e.muscleGroup])
  );

  const frescura = gruposPorFrescura(
    calcularRecuperacion(
      logs
        .map((l) => ({ grupo: gruposDeLogs.get(l.exerciseId), fecha: l.session.date }))
        .filter((t): t is { grupo: string; fecha: Date } => t.grupo !== undefined)
    )
  );

  const excluidos = await prisma.ejercicioExcluido.findMany({
    where: { userId },
    select: { exerciseId: true },
  });

  const disponibles: EjercicioDisponible[] = await prisma.exercise.findMany({
    where: {
      equipment: { some: filtroEquipo },
      id: { notIn: excluidos.map((e) => e.exerciseId) },
    },
    select: { id: true, name: true, muscleGroup: true, tipoMedida: true },
  });

  if (disponibles.length === 0) {
    return {
      ok: false,
      error: soloPesoCorporal
        ? "No hay ejercicios de peso corporal en el catalogo."
        : "No hay ejercicios para tu equipamiento.",
    };
  }

  const plan = generarPlan(
    usuario.level,
    usuario.goal,
    disponibles,
    usuario.diasEntrenamiento,
    usuario.minutosPorSesion,
    frescura
  );

  if (plan.ejercicios.length === 0) {
    return {
      ok: false,
      error: soloPesoCorporal
        ? "No pudimos armar una rutina de peso corporal."
        : "No pudimos armar una rutina con tu equipamiento.",
    };
  }

  const descartables = await prisma.routine.findMany({
    where: { userId, sessions: { none: {} } },
    select: { id: true },
  });
  const idsDescartables = descartables.map((r) => r.id);

  await prisma.$transaction([
    prisma.routineExercise.deleteMany({ where: { routineId: { in: idsDescartables } } }),
    prisma.routine.deleteMany({ where: { id: { in: idsDescartables } } }),
    prisma.routine.updateMany({ where: { userId, active: true }, data: { active: false } }),
    prisma.routine.create({
      data: {
        userId,
        weekStart: inicioDeSemana(new Date()),
        active: true,
        exercises: {
          create: plan.ejercicios.map((ejercicio) => ({
            exerciseId: ejercicio.exerciseId,
            dayOfWeek: ejercicio.dayOfWeek,
            targetSets: ejercicio.targetSets,
            targetReps: ejercicio.targetReps,
          })),
        },
      },
    }),
  ]);

  revalidatePath("/rutina");

  return { ok: true };
}
