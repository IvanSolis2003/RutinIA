"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirUsuarioId } from "@/lib/sesion";
import { generarPlan, inicioDeSemana, type EjercicioDisponible } from "@/lib/motor-rutinas";

export type Resultado = { ok: true } | { ok: false; error: string };

export async function generarRutina(): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      level: true,
      goal: true,
      equipment: { select: { equipmentId: true } },
    },
  });

  if (!usuario) {
    return { ok: false, error: "No encontramos tu perfil." };
  }

  const equipmentIds = usuario.equipment.map((e) => e.equipmentId);

  if (equipmentIds.length === 0) {
    return { ok: false, error: "Primero elige tu equipamiento en el onboarding." };
  }

  const disponibles: EjercicioDisponible[] = await prisma.exercise.findMany({
    where: { equipment: { some: { equipmentId: { in: equipmentIds } } } },
    select: { id: true, name: true, muscleGroup: true },
  });

  if (disponibles.length === 0) {
    return { ok: false, error: "No hay ejercicios para tu equipamiento." };
  }

  const plan = generarPlan(usuario.level, usuario.goal, disponibles);

  if (plan.ejercicios.length === 0) {
    return { ok: false, error: "No pudimos armar una rutina con tu equipamiento." };
  }

  await prisma.$transaction([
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
