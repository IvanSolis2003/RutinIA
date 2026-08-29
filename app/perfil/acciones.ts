"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirUsuarioId, cerrarSesion } from "@/lib/sesion";
import { eliminarCuentaDe } from "@/lib/eliminar-cuenta";

export type Resultado = { ok: true; mensaje: string } | { ok: false; error: string };

export async function reiniciarEntrenamiento(): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  const sesiones = await prisma.workoutSession.findMany({
    where: { userId },
    select: { id: true },
  });
  const idsSesiones = sesiones.map((s) => s.id);

  const rutinas = await prisma.routine.findMany({ where: { userId }, select: { id: true } });
  const idsRutinas = rutinas.map((r) => r.id);

  await prisma.$transaction([
    prisma.exerciseLog.deleteMany({ where: { sessionId: { in: idsSesiones } } }),
    prisma.workoutSession.deleteMany({ where: { userId } }),
    prisma.routineExercise.deleteMany({ where: { routineId: { in: idsRutinas } } }),
    prisma.routine.deleteMany({ where: { userId } }),
  ]);

  revalidatePath("/perfil");
  revalidatePath("/rutina");
  revalidatePath("/");

  return {
    ok: true,
    mensaje: `Listo. Borramos ${idsRutinas.length} ${idsRutinas.length === 1 ? "rutina" : "rutinas"} y ${idsSesiones.length} ${idsSesiones.length === 1 ? "sesion" : "sesiones"}. Tus fotos y tus datos siguen ahi.`,
  };
}

export async function eliminarMiCuenta(confirmacion: string): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  const yo = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });

  if (!yo) {
    return { ok: false, error: "Tu cuenta ya no existe." };
  }

  if (confirmacion.trim().toLowerCase() !== yo.email.toLowerCase()) {
    return { ok: false, error: "Escribe tu correo exactamente como aparece arriba para confirmar." };
  }

  const borrado = await eliminarCuentaDe(userId);

  if (!borrado) {
    return { ok: false, error: "Tu cuenta ya no existe." };
  }

  await cerrarSesion();

  return {
    ok: true,
    mensaje: borrado.avisoDeFotos
      ? `Tu cuenta fue eliminada. ${borrado.avisoDeFotos}`
      : "Tu cuenta y todos tus datos fueron eliminados.",
  };
}

export async function borrarConversacion(): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  const { count } = await prisma.assistantConversation.deleteMany({ where: { userId } });

  revalidatePath("/perfil");
  revalidatePath("/asistente");

  return { ok: true, mensaje: `Borramos ${count} ${count === 1 ? "mensaje" : "mensajes"} del asistente.` };
}

export async function cambiarRecordatorios(activos: boolean): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  await prisma.user.update({
    where: { id: userId },
    data: { recordatorios: activos },
  });

  revalidatePath("/perfil");

  return {
    ok: true,
    mensaje: activos ? "Te vamos a avisar." : "No te vamos a escribir mas.",
  };
}
