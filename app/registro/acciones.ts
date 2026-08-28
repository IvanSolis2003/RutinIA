"use server";

import { prisma } from "@/lib/prisma";
import { hashearPassword } from "@/lib/password";
import { LARGO_MINIMO_PASSWORD as LARGO_MINIMO } from "@/lib/opciones";
import { enviarCorreo, plantillaVerificacion } from "@/lib/correo";
import { baseDeLaApp, nuevoToken, vencimiento } from "@/lib/cuentas";
import {
  LIMITES,
  anotarIntento,
  ipDelCliente,
  mensajeDeEspera,
  seExcedio,
} from "@/lib/limites";

export type Resultado =
  | { ok: true; aviso: string }
  | { ok: false; error: string };

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIVEL_POR_DEFECTO = "principiante";
const OBJETIVO_POR_DEFECTO = "hipertrofia";

const YA_TE_ESCRIBIMOS =
  "Si ese correo puede registrarse, te enviamos un enlace para confirmarlo. Revisa tu bandeja y la carpeta de spam.";

async function mandarVerificacion(email: string, token: string) {
  const enlace = `${baseDeLaApp()}/verificar?token=${token}`;
  return enviarCorreo(email, "Confirma tu correo en RutinIA", plantillaVerificacion(enlace));
}

export async function registrarse(
  correoCrudo: string,
  password: string,
  repeticion: string,
  acepta: boolean = false
): Promise<Resultado> {
  const email = correoCrudo.trim().toLowerCase();

  if (!CORREO_VALIDO.test(email)) {
    return { ok: false, error: "Revisa el correo, no parece valido." };
  }

  if (!acepta) {
    return {
      ok: false,
      error: "Para crear la cuenta tienes que aceptar los terminos y el aviso de privacidad.",
    };
  }

  if (password.length < LARGO_MINIMO) {
    return { ok: false, error: `La contraseña necesita al menos ${LARGO_MINIMO} caracteres.` };
  }

  if (password !== repeticion) {
    return { ok: false, error: "Las dos contraseñas no coinciden." };
  }

  const porIp = `registro:ip:${await ipDelCliente()}`;

  if (await seExcedio(porIp, LIMITES.registroPorIp)) {
    return { ok: false, error: mensajeDeEspera(LIMITES.registroPorIp) };
  }

  // Anotamos antes de mirar la base: si no, crear cuentas para correos ya
  // registrados saldria gratis y el tope no serviria de nada.
  await anotarIntento(porIp, LIMITES.registroPorIp);

  const existente = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerificado: true },
  });

  // Si ya existe y esta verificada, no revelamos nada: el mensaje es el mismo.
  if (existente?.emailVerificado) {
    return { ok: true, aviso: YA_TE_ESCRIBIMOS };
  }

  const token = nuevoToken();
  const passwordHash = await hashearPassword(password);

  if (existente) {
    // se registro y nunca confirmo: le renovamos el enlace
    await prisma.user.update({
      where: { id: existente.id },
      data: { passwordHash, tokenVerificacion: token, tokenExpira: vencimiento() },
    });
  } else {
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        tokenVerificacion: token,
        tokenExpira: vencimiento(),
        level: NIVEL_POR_DEFECTO,
        goal: OBJETIVO_POR_DEFECTO,
      },
    });
  }

  const envio = await mandarVerificacion(email, token);

  if (!envio.ok) {
    return { ok: false, error: `Creamos tu cuenta pero no pudimos enviarte el correo. ${envio.error}` };
  }

  return { ok: true, aviso: YA_TE_ESCRIBIMOS };
}

export async function reenviarVerificacion(correoCrudo: string): Promise<Resultado> {
  const email = correoCrudo.trim().toLowerCase();

  if (!CORREO_VALIDO.test(email)) {
    return { ok: false, error: "Revisa el correo, no parece valido." };
  }

  const porIp = `registro:ip:${await ipDelCliente()}`;

  if (await seExcedio(porIp, LIMITES.registroPorIp)) {
    return { ok: false, error: mensajeDeEspera(LIMITES.registroPorIp) };
  }

  await anotarIntento(porIp, LIMITES.registroPorIp);

  const cuenta = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerificado: true },
  });

  if (!cuenta || cuenta.emailVerificado) {
    return { ok: true, aviso: YA_TE_ESCRIBIMOS };
  }

  const token = nuevoToken();
  await prisma.user.update({
    where: { id: cuenta.id },
    data: { tokenVerificacion: token, tokenExpira: vencimiento() },
  });

  const envio = await mandarVerificacion(email, token);

  if (!envio.ok) {
    return { ok: false, error: envio.error };
  }

  return { ok: true, aviso: YA_TE_ESCRIBIMOS };
}
