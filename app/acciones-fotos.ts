"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { cloudinary } from "@/lib/cloudinary";
import { exigirUsuarioId } from "@/lib/sesion";
import { VALORES_TIPO_FOTO } from "@/lib/opciones";

export type Resultado = { ok: true } | { ok: false; error: string };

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

  revalidatePath("/progreso");

  return { ok: true };
}
