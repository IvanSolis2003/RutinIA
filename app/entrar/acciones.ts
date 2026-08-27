"use server";

import { prisma } from "@/lib/prisma";
import { crearSesion, cerrarSesion } from "@/lib/sesion";
import { verificarPassword } from "@/lib/password";
import { tieneEquipamiento } from "@/lib/perfil";
import { estadoDe, MENSAJE_POR_ESTADO } from "@/lib/cuentas";
import {
  LIMITES,
  anotarIntento,
  ipDelCliente,
  mensajeDeEspera,
  olvidarIntentos,
  seExcedio,
} from "@/lib/limites";

export type Resultado = { ok: true; destino: string } | { ok: false; error: string };

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MENSAJE_GENERICO = "Correo o contraseña incorrectos.";

export async function entrar(email: string, password: string): Promise<Resultado> {
  const limpio = email.trim().toLowerCase();

  if (!CORREO_VALIDO.test(limpio) || password.length === 0) {
    return { ok: false, error: MENSAJE_GENERICO };
  }

  const porCorreo = `entrar:correo:${limpio}`;
  const porIp = `entrar:ip:${await ipDelCliente()}`;

  if (await seExcedio(porCorreo, LIMITES.entrarPorCorreo)) {
    return { ok: false, error: mensajeDeEspera(LIMITES.entrarPorCorreo) };
  }

  if (await seExcedio(porIp, LIMITES.entrarPorIp)) {
    return { ok: false, error: mensajeDeEspera(LIMITES.entrarPorIp) };
  }

  const usuario = await prisma.user.findUnique({
    where: { email: limpio },
    select: { id: true, passwordHash: true, emailVerificado: true, aprobado: true },
  });

  const coincide = await verificarPassword(password, usuario?.passwordHash ?? null);

  if (!usuario || !coincide) {
    await anotarIntento(porCorreo, LIMITES.entrarPorCorreo);
    await anotarIntento(porIp, LIMITES.entrarPorIp);
    return { ok: false, error: MENSAJE_GENERICO };
  }

  // La credencial es correcta: recien aqui podemos hablar del estado de la cuenta
  // sin filtrarle a un desconocido que ese correo existe.
  const estado = estadoDe(usuario);

  if (estado !== "lista") {
    return { ok: false, error: MENSAJE_POR_ESTADO[estado] };
  }

  await olvidarIntentos(porCorreo);
  await crearSesion(usuario.id);

  const listo = await tieneEquipamiento(usuario.id);

  return { ok: true, destino: listo ? "/rutina" : "/onboarding" };
}

export async function salir(): Promise<Resultado> {
  await cerrarSesion();
  return { ok: true, destino: "/entrar" };
}
