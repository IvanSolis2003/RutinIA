import { PrismaClient } from "../app/generated/prisma/client.ts";
import { PrismaNeon } from "@prisma/adapter-neon";
import {
  API_WGER,
  EQUIPO_EN_ESPANOL,
  GRUPO_POR_CATEGORIA,
  elegirImagen,
  elegirTraduccion,
  limpiarHtml,
  type ImagenWger,
  type TraduccionWger,
} from "../lib/wger.ts";
import "dotenv/config";

const POR_PAGINA = 100;

type EquipoWger = { id: number; name: string };

type EjercicioWger = {
  id: number;
  category: { id: number; name: string } | null;
  equipment: EquipoWger[];
  translations: TraduccionWger[];
  videos: { video: string }[];
  images: ImagenWger[];
};

function crearCliente() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Falta la variable de entorno DATABASE_URL");
  }

  return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}

const prisma = crearCliente();

async function pedirJson<T>(url: string): Promise<T> {
  const respuesta = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!respuesta.ok) {
    throw new Error(`wger respondio ${respuesta.status} en ${url}`);
  }

  return (await respuesta.json()) as T;
}

async function sembrarEquipamiento(): Promise<Map<number, string>> {
  const datos = await pedirJson<{ results: EquipoWger[] }>(
    `${API_WGER}/equipment/?limit=100`
  );

  const idPorWger = new Map<number, string>();

  for (const equipo of datos.results) {
    const nombre = EQUIPO_EN_ESPANOL[equipo.id];
    if (!nombre) continue;

    const guardado = await prisma.equipment.upsert({
      where: { name: nombre },
      update: {},
      create: { name: nombre },
    });

    idPorWger.set(equipo.id, guardado.id);
  }

  return idPorWger;
}

async function descargarEjercicios(): Promise<EjercicioWger[]> {
  const ejercicios: EjercicioWger[] = [];
  let offset = 0;

  for (;;) {
    const pagina = await pedirJson<{ count: number; results: EjercicioWger[] }>(
      `${API_WGER}/exerciseinfo/?limit=${POR_PAGINA}&offset=${offset}`
    );

    ejercicios.push(...pagina.results);
    offset += POR_PAGINA;

    if (offset >= pagina.count) break;
  }

  return ejercicios;
}

async function sembrarEjercicios(idEquipoPorWger: Map<number, string>) {
  const crudos = await descargarEjercicios();
  let creados = 0;
  let actualizados = 0;
  let omitidos = 0;

  for (const crudo of crudos) {
    const grupo = crudo.category ? GRUPO_POR_CATEGORIA[crudo.category.id] : undefined;

    if (!grupo) {
      omitidos++;
      continue;
    }

    const traduccion = elegirTraduccion(crudo.translations ?? []);

    if (!traduccion) {
      omitidos++;
      continue;
    }

    const equipos = (crudo.equipment ?? [])
      .map((equipo) => idEquipoPorWger.get(equipo.id))
      .filter((id): id is string => Boolean(id));

    const datos = {
      name: traduccion.name.trim(),
      muscleGroup: grupo,
      description: limpiarHtml(traduccion.description),
      videoUrl: crudo.videos?.[0]?.video ?? null,
      imageUrl: elegirImagen(crudo.images),
    };

    const existente = await prisma.exercise.findUnique({
      where: { wgerId: crudo.id },
      select: { id: true },
    });

    if (existente) {
      await prisma.exercise.update({ where: { id: existente.id }, data: datos });
      await prisma.exerciseEquipment.deleteMany({ where: { exerciseId: existente.id } });
      await prisma.exerciseEquipment.createMany({
        data: equipos.map((equipmentId) => ({ exerciseId: existente.id, equipmentId })),
      });
      actualizados++;
      continue;
    }

    await prisma.exercise.create({
      data: {
        ...datos,
        wgerId: crudo.id,
        equipment: { create: equipos.map((equipmentId) => ({ equipmentId })) },
      },
    });

    creados++;
  }

  console.log(
    `Ejercicios creados: ${creados}. Actualizados: ${actualizados}. Omitidos: ${omitidos}.`
  );
}

async function main() {
  const idEquipoPorWger = await sembrarEquipamiento();
  console.log(`Equipamiento disponible: ${idEquipoPorWger.size} items.`);

  await sembrarEjercicios(idEquipoPorWger);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
