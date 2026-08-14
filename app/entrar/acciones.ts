"use server";

import { prisma } from "@/lib/prisma";
import { crearSesion, cerrarSesion } from "@/lib/sesion";
import { verificarPassword } from "@/lib/password";
import { tieneEquipamiento } from "@/lib/perfil";

export type Resultado = { ok: true; destino: string } | { ok: false; error: string };

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MENSAJE_GENERICO = "Correo o contraseña incorrectos.";

export async function entrar(email: string, password: string): Promise<Resultado> {
  const limpio = email.trim().toLowerCase();

  if (!CORREO_VALIDO.test(limpio) || password.length === 0) {
    return { ok: false, error: MENSAJE_GENERICO };
  }

  const usuario = await prisma.user.findUnique({
    where: { email: limpio },
    select: { id: true, passwordHash: true },
  });

  const coincide = await verificarPassword(password, usuario?.passwordHash ?? null);

  if (!usuario || !coincide) {
    return { ok: false, error: MENSAJE_GENERICO };
  }

  await crearSesion(usuario.id);

  const listo = await tieneEquipamiento(usuario.id);

  return { ok: true, destino: listo ? "/rutina" : "/onboarding" };
}

export async function salir(): Promise<Resultado> {
  await cerrarSesion();
  return { ok: true, destino: "/entrar" };
}
