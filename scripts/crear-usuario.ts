import { PrismaClient } from "../app/generated/prisma/client.ts";
import { PrismaNeon } from "@prisma/adapter-neon";
import { hashearPassword } from "../lib/password.ts";
import { LARGO_MINIMO_PASSWORD as LARGO_MINIMO } from "../lib/opciones.ts";
import { VALORES_NIVEL, VALORES_OBJETIVO } from "../lib/opciones.ts";
import "dotenv/config";

const [, , correoCrudo, password, nivelCrudo, objetivoCrudo] = process.argv;

if (!correoCrudo || !password) {
  console.error("Uso: node scripts/crear-usuario.ts <correo> <password> [nivel] [objetivo]");
  console.error(`  nivel:    ${VALORES_NIVEL.join(" | ")}`);
  console.error(`  objetivo: ${VALORES_OBJETIVO.join(" | ")}`);
  process.exit(1);
}

const email = correoCrudo.trim().toLowerCase();
const level = nivelCrudo ?? "intermedio";
const goal = objetivoCrudo ?? "hipertrofia";

if (password.length < LARGO_MINIMO) {
  console.error(`La contraseña necesita al menos ${LARGO_MINIMO} caracteres.`);
  process.exit(1);
}

if (!VALORES_NIVEL.includes(level)) {
  console.error(`Nivel no valido: ${level}`);
  process.exit(1);
}

if (!VALORES_OBJETIVO.includes(goal)) {
  console.error(`Objetivo no valido: ${goal}`);
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL! }),
});

const passwordHash = await hashearPassword(password);

const usuario = await prisma.user.upsert({
  where: { email },
  update: { passwordHash },
  create: { email, passwordHash, level, goal },
  select: { id: true, email: true, level: true, goal: true, createdAt: true },
});

console.log(`usuario listo: ${usuario.email}`);
console.log(`  id: ${usuario.id}`);
console.log(`  nivel: ${usuario.level} | objetivo: ${usuario.goal}`);
console.log(`  contraseña guardada como hash scrypt, nunca en texto plano`);

await prisma.$disconnect();
