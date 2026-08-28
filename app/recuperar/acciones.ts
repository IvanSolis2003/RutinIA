"use server";

import { prisma } from "@/lib/prisma";
import { hashearPassword } from "@/lib/password";
import { LARGO_MINIMO_PASSWORD as LARGO_MINIMO } from "@/lib/opciones";
import { enviarCorreo, plantillaReinicio } from "@/lib/correo";
import { baseDeLaApp, nuevoToken, vencimiento, tokenVigente } from "@/lib/cuentas";
import { cerrarSesionesDe } from "@/lib/sesion";
import {
  LIMITES,
  anotarIntento,
  ipDelCliente,
  mensajeDeEspera,
  seExcedio,
} from "@/lib/limites";

export type Resultado = { ok: true; aviso: string } | { ok: false; error: string };

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMATO_TOKEN = /^[0-9a-f]{64}$/;

const YA_TE_ESCRIBIMOS =
  "Si ese correo tiene una cuenta, te enviamos un enlace para cambiar la contraseña. Revisa tu bandeja y la carpeta de spam.";

const ENLACE_INSERVIBLE =
  "Este enlace ya no sirve. Puede haber vencido o haberse usado. Pide uno nuevo desde la pantalla de entrada.";

export async function pedirReinicio(correoCrudo: string): Promise<Resultado> {
  const email = correoCrudo.trim().toLowerCase();

  if (!CORREO_VALIDO.test(email)) {
    return { ok: false, error: "Revisa el correo, no parece valido." };
  }

  const porCorreo = `recuperar:correo:${email}`;
  const porIp = `recuperar:ip:${await ipDelCliente()}`;

  if (await seExcedio(porCorreo, LIMITES.recuperarPorCorreo)) {
    return { ok: false, error: mensajeDeEspera(LIMITES.recuperarPorCorreo) };
  }

  if (await seExcedio(porIp, LIMITES.recuperarPorIp)) {
    return { ok: false, error: mensajeDeEspera(LIMITES.recuperarPorIp) };
  }

  // Anotamos exista o no la cuenta: si solo contaramos los aciertos, la
  // diferencia de comportamiento delataria que correos estan registrados.
  await anotarIntento(porCorreo, LIMITES.recuperarPorCorreo);
  await anotarIntento(porIp, LIMITES.recuperarPorIp);

  const cuenta = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  // Si no existe cortamos aqui con el mismo mensaje: no le confirmamos a un
  // desconocido que ese correo esta registrado.
  if (!cuenta) {
    return { ok: true, aviso: YA_TE_ESCRIBIMOS };
  }

  const token = nuevoToken();

  await prisma.user.update({
    where: { id: cuenta.id },
    data: { tokenReinicio: token, tokenReinicioExpira: vencimiento() },
  });

  const envio = await enviarCorreo(
    email,
    "Cambia tu contraseña de RutinIA",
    plantillaReinicio(`${baseDeLaApp()}/recuperar/nueva?token=${token}`)
  );

  if (!envio.ok) {
    return { ok: false, error: `No pudimos enviarte el correo. ${envio.error}` };
  }

  return { ok: true, aviso: YA_TE_ESCRIBIMOS };
}

export async function reiniciarPassword(
  token: string,
  password: string,
  repeticion: string
): Promise<Resultado> {
  if (!FORMATO_TOKEN.test(token)) {
    return { ok: false, error: ENLACE_INSERVIBLE };
  }

  if (password.length < LARGO_MINIMO) {
    return { ok: false, error: `La contraseña necesita al menos ${LARGO_MINIMO} caracteres.` };
  }

  if (password !== repeticion) {
    return { ok: false, error: "Las dos contraseñas no coinciden." };
  }

  const cuenta = await prisma.user.findUnique({
    where: { tokenReinicio: token },
    select: { id: true, tokenReinicioExpira: true, emailVerificado: true },
  });

  if (!cuenta || !tokenVigente(cuenta.tokenReinicioExpira)) {
    return { ok: false, error: ENLACE_INSERVIBLE };
  }

  await prisma.user.update({
    where: { id: cuenta.id },
    data: {
      passwordHash: await hashearPassword(password),
      tokenReinicio: null,
      tokenReinicioExpira: null,
      // recibir el correo prueba que la direccion es suya
      emailVerificado: cuenta.emailVerificado ?? new Date(),
    },
  });

  await cerrarSesionesDe(cuenta.id);

  return {
    ok: true,
    aviso: "Listo, tu contraseña quedo cambiada. Ya puedes entrar con la nueva.",
  };
}
