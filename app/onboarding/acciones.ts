"use server";

import { prisma } from "@/lib/prisma";
import { cloudinary } from "@/lib/cloudinary";
import { crearSesion, exigirUsuarioId } from "@/lib/sesion";
import { VALORES_NIVEL, VALORES_OBJETIVO, VALORES_TIPO_FOTO } from "@/lib/opciones";

export type DatosPerfil = {
  email: string;
  name: string;
  age: string;
  heightCm: string;
  weightKg: string;
  level: string;
  goal: string;
};

export type Resultado = { ok: true } | { ok: false; error: string };

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function aEntero(valor: string, minimo: number, maximo: number): number | null {
  const numero = Number.parseInt(valor, 10);
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) return null;
  return numero;
}

function aDecimal(valor: string, minimo: number, maximo: number): number | null {
  const numero = Number.parseFloat(valor.replace(",", "."));
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) return null;
  return numero;
}

export async function guardarPerfil(datos: DatosPerfil): Promise<Resultado> {
  const email = datos.email.trim().toLowerCase();

  if (!CORREO_VALIDO.test(email)) {
    return { ok: false, error: "Revisa el correo, no parece valido." };
  }

  if (!VALORES_NIVEL.includes(datos.level)) {
    return { ok: false, error: "Elige tu nivel." };
  }

  if (!VALORES_OBJETIVO.includes(datos.goal)) {
    return { ok: false, error: "Elige tu objetivo." };
  }

  const age = datos.age ? aEntero(datos.age, 12, 100) : null;
  if (datos.age && age === null) {
    return { ok: false, error: "La edad tiene que estar entre 12 y 100." };
  }

  const heightCm = datos.heightCm ? aEntero(datos.heightCm, 100, 250) : null;
  if (datos.heightCm && heightCm === null) {
    return { ok: false, error: "La altura tiene que estar entre 100 y 250 cm." };
  }

  const weightKg = datos.weightKg ? aDecimal(datos.weightKg, 30, 300) : null;
  if (datos.weightKg && weightKg === null) {
    return { ok: false, error: "El peso tiene que estar entre 30 y 300 kg." };
  }

  const name = datos.name.trim() || null;

  const usuario = await prisma.user.upsert({
    where: { email },
    update: { name, age, heightCm, weightKg, level: datos.level, goal: datos.goal },
    create: { email, name, age, heightCm, weightKg, level: datos.level, goal: datos.goal },
  });

  await crearSesion(usuario.id);

  return { ok: true };
}

export async function guardarEquipamiento(equipmentIds: string[]): Promise<Resultado> {
  const userId = await exigirUsuarioId();
  const unicos = [...new Set(equipmentIds)];

  const existentes = await prisma.equipment.findMany({
    where: { id: { in: unicos } },
    select: { id: true },
  });

  if (existentes.length !== unicos.length) {
    return { ok: false, error: "Hay equipamiento que ya no existe en el catalogo." };
  }

  await prisma.$transaction([
    prisma.userEquipment.deleteMany({ where: { userId } }),
    prisma.userEquipment.createMany({
      data: existentes.map((equipo) => ({ userId, equipmentId: equipo.id })),
    }),
  ]);

  return { ok: true };
}

export type FirmaSubida = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

export async function firmarSubida(): Promise<
  { ok: true; firma: FirmaSubida } | { ok: false; error: string }
> {
  const userId = await exigirUsuarioId();
  const { cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret } = cloudinary.config();

  if (!cloudName || !apiKey || !apiSecret) {
    return { ok: false, error: "Cloudinary no esta configurado todavia." };
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = `rutinia/progreso/${userId}`;
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, apiSecret);

  return { ok: true, firma: { cloudName, apiKey, timestamp, folder, signature } };
}

export async function guardarFoto(tipo: string, url: string): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  if (!VALORES_TIPO_FOTO.includes(tipo)) {
    return { ok: false, error: "Tipo de foto no valido." };
  }

  if (!url.startsWith("https://res.cloudinary.com/")) {
    return { ok: false, error: "La URL de la foto no viene de Cloudinary." };
  }

  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: { weightKg: true },
  });

  await prisma.progressPhoto.create({
    data: { userId, type: tipo, url, weightKg: usuario?.weightKg ?? null },
  });

  return { ok: true };
}
