import { PrismaClient } from "../app/generated/prisma/client.ts";
import { PrismaNeon } from "@prisma/adapter-neon";
import "dotenv/config";

const [, , correoCrudo] = process.argv;

if (!correoCrudo) {
  console.error("Uso: node scripts/hacer-admin.ts <correo>");
  process.exit(1);
}

const email = correoCrudo.trim().toLowerCase();

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL! }),
});

const existente = await prisma.user.findUnique({ where: { email }, select: { id: true } });

if (!existente) {
  console.error(`No existe ninguna cuenta con ${email}. Creala primero con scripts/crear-usuario.ts`);
  await prisma.$disconnect();
  process.exit(1);
}

const usuario = await prisma.user.update({
  where: { email },
  data: { esAdmin: true, aprobado: true, emailVerificado: new Date() },
  select: { email: true, esAdmin: true, aprobado: true, emailVerificado: true },
});

console.log(`${usuario.email}`);
console.log(`  admin: ${usuario.esAdmin} | aprobado: ${usuario.aprobado} | correo verificado: ${usuario.emailVerificado !== null}`);

await prisma.$disconnect();
