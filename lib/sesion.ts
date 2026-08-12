import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const NOMBRE_COOKIE = "rutinia_sesion";
const DURACION_DIAS = 30;

function obtenerSecreto(): string {
  const secreto = process.env.NEXTAUTH_SECRET;

  if (!secreto) {
    throw new Error("Falta la variable de entorno NEXTAUTH_SECRET");
  }

  return secreto;
}

function firmar(userId: string): string {
  return createHmac("sha256", obtenerSecreto()).update(userId).digest("hex");
}

export async function crearSesion(userId: string): Promise<void> {
  const almacen = await cookies();

  almacen.set(NOMBRE_COOKIE, `${userId}.${firmar(userId)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION_DIAS * 24 * 60 * 60,
  });
}

export async function cerrarSesion(): Promise<void> {
  const almacen = await cookies();
  almacen.delete(NOMBRE_COOKIE);
}

export async function obtenerUsuarioId(): Promise<string | null> {
  const almacen = await cookies();
  const bruto = almacen.get(NOMBRE_COOKIE)?.value;

  if (!bruto) return null;

  const corte = bruto.lastIndexOf(".");
  if (corte < 1) return null;

  const userId = bruto.slice(0, corte);
  const firmaRecibida = Buffer.from(bruto.slice(corte + 1), "hex");
  const firmaEsperada = Buffer.from(firmar(userId), "hex");

  if (firmaRecibida.length !== firmaEsperada.length) return null;
  if (!timingSafeEqual(firmaRecibida, firmaEsperada)) return null;

  return userId;
}

export async function exigirUsuarioId(): Promise<string> {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    throw new Error("No hay sesion activa");
  }

  return userId;
}
