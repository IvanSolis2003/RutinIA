export type TipoMedida = "reps" | "segundos";

export const PALABRAS_ISOMETRICAS = [
  "plancha",
  "plank",
  "hold",
  "isometric",
  "isometrico",
  "isometrica",
  "wall sit",
  "sentadilla en la pared",
  "hollow",
  "superman",
  "dead hang",
  "colgarse",
  "l-sit",
  "l sit",
];

// Un nombre puede llevar "plancha" y aun asi medirse en repeticiones: la
// plancha a flexion, el remo en plancha o los plank jacks son movimientos.
// Sin estas exclusiones el detector marca 40 ejercicios y una decena esta mal.
export const PALABRAS_DINAMICAS = [
  "flexion",
  "jack",
  "dinamic",
  "altern",
  "extension",
  "elevacion",
  "toque",
  "caminante",
  "pull-up",
  "pullup",
  "press",
  "remo",
  "curl",
  "marcha",
  "salto",
  "jump",
  "escalador",
  "mountain",
  "rotacion",
  "giro",
];

function normalizar(nombre: string): string {
  return nombre
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function esIsometrico(nombre: string): boolean {
  const limpio = normalizar(nombre);

  if (PALABRAS_DINAMICAS.some((palabra) => limpio.includes(palabra))) {
    return false;
  }

  return PALABRAS_ISOMETRICAS.some((palabra) => limpio.includes(palabra));
}

export function medidaDe(nombre: string): TipoMedida {
  return esIsometrico(nombre) ? "segundos" : "reps";
}

export const SEGUNDOS_POR_OBJETIVO: Record<string, number> = {
  fuerza: 30,
  hipertrofia: 40,
  perdida_grasa: 45,
  resistencia: 60,
};

export const SEGUNDOS_POR_DEFECTO = 40;
export const SERIES_ISOMETRICAS = 3;

export const INCREMENTO_SEGUNDOS = 5;
export const TOPE_SEGUNDOS = 180;

export function segundosDe(objetivo: string): number {
  return SEGUNDOS_POR_OBJETIVO[objetivo] ?? SEGUNDOS_POR_DEFECTO;
}

export function rotularObjetivo(
  tipo: TipoMedida,
  series: number,
  cantidad: number,
  kg: number | null
): string {
  const cuerpo =
    tipo === "segundos" ? `${series} x ${cantidad} s` : `${series} x ${cantidad}`;

  return kg !== null ? `${cuerpo} · ${kg} kg` : cuerpo;
}

export function rotularCantidad(tipo: TipoMedida): string {
  return tipo === "segundos" ? "Segundos" : "Reps";
}

export function comoMedida(valor: string): TipoMedida {
  return valor === "segundos" ? "segundos" : "reps";
}
