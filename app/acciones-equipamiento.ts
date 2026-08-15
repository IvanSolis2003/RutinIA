"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirUsuarioId } from "@/lib/sesion";
import { reconocerEquipamientoEnImagen, type Confianza } from "@/lib/vision";

export type Resultado = { ok: true } | { ok: false; error: string };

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

  if (unicos.length === 0) {
    return { ok: false, error: "Elige al menos una opcion. Si no tienes nada, marca peso corporal." };
  }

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

  revalidatePath("/perfil");
  revalidatePath("/perfil/equipamiento");
  revalidatePath("/rutina");

  return { ok: true };
}
