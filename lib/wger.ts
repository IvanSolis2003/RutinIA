export const API_WGER = "https://wger.de/api/v2";
export const IDIOMA_ESPANOL = 4;
export const IDIOMA_INGLES = 2;

export const GRUPO_POR_CATEGORIA: Record<number, string> = {
  8: "brazo",
  9: "pierna",
  10: "core",
  11: "pecho",
  12: "espalda",
  13: "hombro",
  14: "pierna",
};

export const EQUIPO_EN_ESPANOL: Record<number, string> = {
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

export type ImagenWger = {
  image: string;
  is_main: boolean;
  thumbnails?: { small?: string; medium?: string };
};

export type TraduccionWger = {
  name: string;
  description?: string | null;
  language: number;
};

export function elegirImagen(imagenes: ImagenWger[] | undefined): string | null {
  if (!imagenes || imagenes.length === 0) return null;

  const principal = imagenes.find((i) => i.is_main) ?? imagenes[0];
  return principal.thumbnails?.medium ?? principal.image ?? null;
}

export function elegirTraduccion(
  traducciones: TraduccionWger[] | undefined
): TraduccionWger | null {
  const lista = traducciones ?? [];

  const espanol = lista.find((t) => t.language === IDIOMA_ESPANOL && t.name?.trim());
  if (espanol) return espanol;

  return lista.find((t) => t.language === IDIOMA_INGLES && t.name?.trim()) ?? null;
}

export function claveDeEjercicio(nombre: string, grupo: string): string {
  return `${nombre.trim().toLowerCase()}|${grupo}`;
}

export function limpiarHtml(html: string | null | undefined): string | null {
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
