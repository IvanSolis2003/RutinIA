"use server";

import { prisma } from "@/lib/prisma";
import { exigirUsuarioId } from "@/lib/sesion";
import { VALORES_NIVEL, VALORES_OBJETIVO } from "@/lib/opciones";
import { reconocerEquipamientoEnImagen, type Confianza } from "@/lib/vision";

export type DatosPerfil = {
  name: string;
  age: string;
  heightCm: string;
  weightKg: string;
  level: string;
  goal: string;
};

export type Resultado = { ok: true } | { ok: false; error: string };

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
  const userId = await exigirUsuarioId();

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

  await prisma.user.update({
    where: { id: userId },
    data: { name, age, heightCm, weightKg, level: datos.level, goal: datos.goal },
  });

  return { ok: true };
}

export type ResultadoReconocer =
  | { ok: true; equipmentIds: string[]; nombres: string[]; confianza: Confianza }
  | { ok: false; error: string };

const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];
const PESO_MAXIMO_BASE64 = 4_000_000;

export async function reconocerEquipamiento(
  imagenBase64: string,
  tipoMime: string
): Promise<ResultadoReconocer> {
  await exigirUsuarioId();

  if (!TIPOS_IMAGEN.includes(tipoMime)) {
    return { ok: false, error: "Formato de imagen no soportado." };
  }

  if (imagenBase64.length > PESO_MAXIMO_BASE64) {
    return { ok: false, error: "La foto es demasiado pesada. Prueba con otra." };
  }

  const catalogo = await prisma.equipment.findMany({ select: { id: true, name: true } });
  const nombres = catalogo.map((e) => e.name);

  const analisis = await reconocerEquipamientoEnImagen(imagenBase64, tipoMime, nombres);

  if (!analisis.ok) {
    return { ok: false, error: analisis.error };
  }

  const porNombre = new Map(catalogo.map((e) => [e.name, e.id]));
  const equipmentIds = analisis.equipamiento
    .map((nombre) => porNombre.get(nombre))
    .filter((id): id is string => Boolean(id));

  return {
    ok: true,
    equipmentIds,
    nombres: analisis.equipamiento,
    confianza: analisis.confianza,
  };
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

