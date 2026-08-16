import { PrismaClient } from "../app/generated/prisma/client.ts";
import { PrismaNeon } from "@prisma/adapter-neon";
import {
  API_WGER,
  GRUPO_POR_CATEGORIA,
  claveDeEjercicio,
  elegirImagen,
  elegirTraduccion,
  type ImagenWger,
  type TraduccionWger,
} from "../lib/wger.ts";
import "dotenv/config";

type EjercicioWger = {
  id: number;
  category: { id: number } | null;
  images: ImagenWger[];
  translations: TraduccionWger[];
};

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL! }),
});

async function descargar(): Promise<EjercicioWger[]> {
  const todos: EjercicioWger[] = [];
  let offset = 0;

  for (;;) {
    const respuesta = await fetch(`${API_WGER}/exerciseinfo/?limit=100&offset=${offset}`, {
      headers: { Accept: "application/json" },
    });

    if (!respuesta.ok) throw new Error(`wger respondio ${respuesta.status}`);

    const pagina = (await respuesta.json()) as { count: number; results: EjercicioWger[] };
    todos.push(...pagina.results);
    offset += 100;

    if (offset >= pagina.count) break;
  }

  return todos;
}

const crudos = await descargar();
console.log(`descargados de wger: ${crudos.length}`);

const nuestros = await prisma.exercise.findMany({
  select: { id: true, name: true, muscleGroup: true },
});
console.log(`ejercicios en la base: ${nuestros.length}`);

const porClave = new Map<string, string[]>();
for (const e of nuestros) {
  const clave = claveDeEjercicio(e.name, e.muscleGroup);
  porClave.set(clave, [...(porClave.get(clave) ?? []), e.id]);
}

let conImagen = 0;
let soloId = 0;
let ambiguos = 0;
let sinPareja = 0;

for (const crudo of crudos) {
  const grupo = crudo.category ? GRUPO_POR_CATEGORIA[crudo.category.id] : undefined;
  if (!grupo) continue;

  const traduccion = elegirTraduccion(crudo.translations);
  if (!traduccion) continue;

  const candidatos = porClave.get(claveDeEjercicio(traduccion.name, grupo));

  if (!candidatos) {
    sinPareja++;
    continue;
  }

  if (candidatos.length > 1) {
    ambiguos++;
    continue;
  }

  const imageUrl = elegirImagen(crudo.images);

  await prisma.exercise.update({
    where: { id: candidatos[0] },
    data: { wgerId: crudo.id, imageUrl },
  });

  if (imageUrl) conImagen++;
  else soloId++;
}

console.log(`\nactualizados con imagen: ${conImagen}`);
console.log(`actualizados solo con wgerId: ${soloId}`);
console.log(`ambiguos, sin tocar: ${ambiguos}`);
console.log(`sin pareja en la base: ${sinPareja}`);

const totales = {
  conImagen: await prisma.exercise.count({ where: { imageUrl: { not: null } } }),
  conWgerId: await prisma.exercise.count({ where: { wgerId: { not: null } } }),
  total: await prisma.exercise.count(),
};

console.log(
  `\nen la base ahora: ${totales.conImagen} con imagen, ${totales.conWgerId} con wgerId, de ${totales.total}`
);

await prisma.$disconnect();
