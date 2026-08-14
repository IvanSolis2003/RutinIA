export const RUTA_WASM = "/mediapipe/wasm";
export const RUTA_MODELO = "/mediapipe/pose_landmarker_lite.task";

export type Punto = { x: number; y: number; visibility?: number };

export const VISIBILIDAD_MINIMA = 0.5;

function usable(punto: Punto | undefined): punto is Punto {
  if (!punto) return false;
  if (punto.visibility === undefined) return true;
  return punto.visibility >= VISIBILIDAD_MINIMA;
}

export const CONEXIONES: [number, number][] = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
];

const HOMBRO_IZQ = 11;
const HOMBRO_DER = 12;
const CADERA_IZQ = 23;
const CADERA_DER = 24;

function medio(a: Punto, b: Punto): Punto {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function alturaTorso(puntos: Punto[]): number | null {
  const hombroIzq = puntos[HOMBRO_IZQ];
  const hombroDer = puntos[HOMBRO_DER];
  const caderaIzq = puntos[CADERA_IZQ];
  const caderaDer = puntos[CADERA_DER];

  if (!usable(hombroIzq) || !usable(hombroDer)) return null;
  if (!usable(caderaIzq) || !usable(caderaDer)) return null;

  const hombros = medio(hombroIzq, hombroDer);
  const caderas = medio(caderaIzq, caderaDer);
  const alto = Math.hypot(caderas.x - hombros.x, caderas.y - hombros.y);

  return alto > 0 ? alto : null;
}

export function anchoHombros(puntos: Punto[]): number | null {
  const izq = puntos[HOMBRO_IZQ];
  const der = puntos[HOMBRO_DER];

  if (!usable(izq) || !usable(der)) return null;

  const ancho = Math.hypot(der.x - izq.x, der.y - izq.y);
  return ancho > 0 ? ancho : null;
}

export function factorDeAlineacion(base: Punto[], comparada: Punto[]): number {
  const torsoBase = alturaTorso(base);
  const torsoComparada = alturaTorso(comparada);

  if (torsoBase && torsoComparada) {
    return torsoBase / torsoComparada;
  }

  const hombrosBase = anchoHombros(base);
  const hombrosComparada = anchoHombros(comparada);

  if (hombrosBase && hombrosComparada) {
    return hombrosBase / hombrosComparada;
  }

  return 1;
}
