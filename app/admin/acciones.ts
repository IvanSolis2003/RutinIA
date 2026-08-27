"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirUsuarioId, cerrarSesionesDe } from "@/lib/sesion";
import { enviarCorreo, plantillaAprobacion } from "@/lib/correo";
import { eliminarCuentaDe } from "@/lib/eliminar-cuenta";

export type Resultado = { ok: true; aviso: string } | { ok: false; error: string };

async function exigirAdmin(): Promise<string> {
  const userId = await exigirUsuarioId();

  const yo = await prisma.user.findUnique({
    where: { id: userId },
    select: { esAdmin: true },
  });

  if (!yo?.esAdmin) {
    throw new Error("Esta pantalla es solo para administradores");
  }

  return userId;
}

export async function aprobarCuenta(id: string): Promise<Resultado> {
  await exigirAdmin();

  const cuenta = await prisma.user.findUnique({
    where: { id },
    select: { email: true, emailVerificado: true, aprobado: true },
  });

  if (!cuenta) {
    return { ok: false, error: "Esa cuenta ya no existe." };
  }

  if (!cuenta.emailVerificado) {
    return {
      ok: false,
      error: "Esa cuenta todavia no confirmo su correo. Espera a que lo haga antes de habilitarla.",
    };
  }

  if (cuenta.aprobado) {
    return { ok: true, aviso: `${cuenta.email} ya estaba habilitada.` };
  }

  await prisma.user.update({ where: { id }, data: { aprobado: true } });

  const envio = await enviarCorreo(cuenta.email, "Tu cuenta de RutinIA esta lista", plantillaAprobacion());

  revalidatePath("/admin");

  return {
    ok: true,
    aviso: envio.ok
      ? `${cuenta.email} habilitada y avisada por correo.`
      : `${cuenta.email} habilitada, pero no pudimos avisarle: ${envio.error}`,
  };
}

export async function eliminarCuenta(id: string): Promise<Resultado> {
  const yo = await exigirAdmin();

  if (id === yo) {
    return { ok: false, error: "No puedes eliminar tu propia cuenta desde aqui." };
  }

  const cuenta = await prisma.user.findUnique({
    where: { id },
    select: { esAdmin: true },
  });

  if (!cuenta) {
    return { ok: false, error: "Esa cuenta ya no existe." };
  }

  if (cuenta.esAdmin) {
    return { ok: false, error: "No puedes eliminar la cuenta de otro administrador." };
  }

  const borrado = await eliminarCuentaDe(id);

  if (!borrado) {
    return { ok: false, error: "Esa cuenta ya no existe." };
  }

  revalidatePath("/admin");

  const detalle = borrado.fotos > 0 ? ` Se borraron ${borrado.fotos} fotos.` : "";

  return {
    ok: true,
    aviso: borrado.avisoDeFotos
      ? `${borrado.email} eliminada. ${borrado.avisoDeFotos}`
      : `${borrado.email} eliminada por completo.${detalle}`,
  };
}

export async function revocarCuenta(id: string): Promise<Resultado> {
  const yo = await exigirAdmin();

  if (id === yo) {
    return { ok: false, error: "No puedes quitarte el acceso a ti mismo." };
  }

  const cuenta = await prisma.user.findUnique({ where: { id }, select: { email: true, esAdmin: true } });

  if (!cuenta) {
    return { ok: false, error: "Esa cuenta ya no existe." };
  }

  if (cuenta.esAdmin) {
    return { ok: false, error: "No puedes quitarle el acceso a otro administrador." };
  }

  await prisma.user.update({ where: { id }, data: { aprobado: false } });
  const cerradas = await cerrarSesionesDe(id);
  revalidatePath("/admin");

  return {
    ok: true,
    aviso:
      cerradas > 0
        ? `${cuenta.email} quedo sin acceso y se cerraron sus sesiones abiertas.`
        : `${cuenta.email} quedo sin acceso.`,
  };
}
