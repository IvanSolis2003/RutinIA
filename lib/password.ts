import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derivar = promisify(scrypt) as (
  clave: string,
  sal: Buffer,
  largo: number
) => Promise<Buffer>;

const LARGO_SAL = 16;
const LARGO_CLAVE = 64;
export const LARGO_MINIMO = 8;

export async function hashearPassword(password: string): Promise<string> {
  const sal = randomBytes(LARGO_SAL);
  const derivada = await derivar(password, sal, LARGO_CLAVE);
  return `scrypt$${sal.toString("hex")}$${derivada.toString("hex")}`;
}

export async function verificarPassword(
  password: string,
  guardado: string | null
): Promise<boolean> {
  if (!guardado) return false;

  const partes = guardado.split("$");
  if (partes.length !== 3 || partes[0] !== "scrypt") return false;

  const sal = Buffer.from(partes[1], "hex");
  const esperada = Buffer.from(partes[2], "hex");

  if (sal.length !== LARGO_SAL || esperada.length !== LARGO_CLAVE) return false;

  const derivada = await derivar(password, sal, LARGO_CLAVE);

  return timingSafeEqual(derivada, esperada);
}
