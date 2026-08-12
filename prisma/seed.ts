import { PrismaClient } from "../app/generated/prisma/client.ts";
import { PrismaNeon } from "@prisma/adapter-neon";
import "dotenv/config";

const API_WGER = "https://wger.de/api/v2";
const IDIOMA_ESPANOL = 4;
const IDIOMA_INGLES = 2;
const POR_PAGINA = 100;

const GRUPO_POR_CATEGORIA: Record<number, string> = {
  8: "brazo",
  9: "pierna",
  10: "core",
  11: "pecho",
  12: "espalda",
  13: "hombro",
  14: "pierna",
};

const EQUIPO_EN_ESPANOL: Record<number, string> = {
  1: "barra",
  2: "barra z",
  3: "mancuernas",
  4: "colchoneta",
  5: "pelota suiza",
  6: "barra de dominadas",
  7: "peso corporal",
  8: "banca",
  9: "banca inclinada",
  10: "kettlebell",
  11: "banda elastica",
  12: "maquina de poleas",
};

type EquipoWger = { id: number; name: string };

type TraduccionWger = {
  name: string;
  description: string | null;
  language: number;
};

type EjercicioWger = {
  id: number;
  category: { id: number; name: string } | null;
  equipment: EquipoWger[];
  translations: TraduccionWger[];
  videos: { video: string }[];
};

function crearCliente() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Falta la variable de entorno DATABASE_URL");
  }

  return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}

const prisma = crearCliente();

function limpiarHtml(html: string | null): string | null {
  if (!html) return null;

  const texto = html
    .replace(/<li>/gi, "\n- ")
    .replace(/<\/(p|div|ol|ul|li|br)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/​/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((linea) => linea.trim())
    .join("\n")
    .trim();

  return texto.length > 0 ? texto : null;
}

function elegirTraduccion(traducciones: TraduccionWger[]): TraduccionWger | null {
  const espanol = traducciones.find(
    (t) => t.language === IDIOMA_ESPANOL && t.name?.trim()
  );
  if (espanol) return espanol;

  const ingles = traducciones.find(
    (t) => t.language === IDIOMA_INGLES && t.name?.trim()
  );
  return ingles ?? null;
}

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
  const existentes = await prisma.exercise.count();

  if (existentes > 0) {
    console.log(
      `Ya hay ${existentes} ejercicios en la base, se omite el import de wger.`
    );
    return;
  }

  const crudos = await descargarEjercicios();
  let creados = 0;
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

    await prisma.exercise.create({
      data: {
        name: traduccion.name.trim(),
        muscleGroup: grupo,
        description: limpiarHtml(traduccion.description),
        videoUrl: crudo.videos?.[0]?.video ?? null,
        equipment: {
          create: equipos.map((equipmentId) => ({ equipmentId })),
        },
      },
    });

    creados++;
  }

  console.log(`Ejercicios creados: ${creados}. Omitidos: ${omitidos}.`);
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
