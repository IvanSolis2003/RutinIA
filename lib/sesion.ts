import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./prisma";
import { estadoDe } from "./cuentas";

const NOMBRE_COOKIE = "rutinia_sesion";
const DURACION_DIAS = 30;

function huella(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function crearSesion(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiraEn = new Date(Date.now() + DURACION_DIAS * 24 * 60 * 60 * 1000);

  await prisma.authSession.deleteMany({
    where: { userId, expiraEn: { lt: new Date() } },
  });

  await prisma.authSession.create({
    data: { id: huella(token), userId, expiraEn },
  });

  const almacen = await cookies();

  almacen.set(NOMBRE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION_DIAS * 24 * 60 * 60,
  });
}

export async function cerrarSesion(): Promise<void> {
  const almacen = await cookies();
  const token = almacen.get(NOMBRE_COOKIE)?.value;

  if (token) {
    await prisma.authSession.deleteMany({ where: { id: huella(token) } });
  }

  almacen.delete(NOMBRE_COOKIE);
}

export async function cerrarSesionesDe(userId: string): Promise<number> {
  const { count } = await prisma.authSession.deleteMany({ where: { userId } });
  return count;
}

export async function obtenerUsuarioId(): Promise<string | null> {
  const almacen = await cookies();
  const token = almacen.get(NOMBRE_COOKIE)?.value;

  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;

  const sesion = await prisma.authSession.findUnique({
    where: { id: huella(token) },
    select: {
      userId: true,
      expiraEn: true,
      user: { select: { emailVerificado: true, aprobado: true } },
    },
  });

  if (!sesion) return null;

  if (sesion.expiraEn.getTime() <= Date.now()) {
    await prisma.authSession.deleteMany({ where: { id: huella(token) } });
    return null;
  }

  if (estadoDe(sesion.user) !== "lista") return null;

  return sesion.userId;
}

export async function exigirUsuarioId(): Promise<string> {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    throw new Error("No hay sesion activa");
  }

  return userId;
}
