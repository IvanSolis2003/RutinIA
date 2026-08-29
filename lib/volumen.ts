export const GRUPOS = ["pecho", "espalda", "pierna", "hombro", "brazo", "core"] as const;
export type Grupo = (typeof GRUPOS)[number];

// Un desbalance por debajo de esto es ruido: con pocas sesiones cualquier
// diferencia parece enorme.
export const MINIMO_SERIES_PARA_OPINAR = 20;
export const DESBALANCE_NOTORIO = 0.5;

export type SerieHecha = { muscleGroup: string; series: number };

export type VolumenPorGrupo = { grupo: string; series: number; parte: number };

export function contarVolumen(hechas: SerieHecha[]): VolumenPorGrupo[] {
  const porGrupo = new Map<string, number>();

  for (const grupo of GRUPOS) porGrupo.set(grupo, 0);

  for (const h of hechas) {
    porGrupo.set(h.muscleGroup, (porGrupo.get(h.muscleGroup) ?? 0) + h.series);
  }

  const total = [...porGrupo.values()].reduce((a, b) => a + b, 0);

  return [...porGrupo.entries()]
    .map(([grupo, series]) => ({
      grupo,
      series,
      parte: total > 0 ? series / total : 0,
    }))
    .sort((a, b) => b.series - a.series);
}

export type Desbalance = { rezagado: string; lider: string; proporcion: number } | null;

// Compara el grupo mas trabajado con el menos trabajado. Devuelve null cuando
// no hay datos suficientes para que la comparacion signifique algo.
export function detectarDesbalance(volumen: VolumenPorGrupo[]): Desbalance {
  const total = volumen.reduce((suma, v) => suma + v.series, 0);
  if (total < MINIMO_SERIES_PARA_OPINAR) return null;

  const conTrabajo = volumen.filter((v) => v.series > 0);
  if (conTrabajo.length < 2) return null;

  const lider = volumen[0];
  const rezagado = volumen[volumen.length - 1];

  if (lider.series === 0) return null;

  const proporcion = rezagado.series / lider.series;
  if (proporcion >= DESBALANCE_NOTORIO) return null;

  return { rezagado: rezagado.grupo, lider: lider.grupo, proporcion };
}

export function rotularDesbalance(d: NonNullable<Desbalance>): string {
  const veces = d.proporcion === 0 ? null : Math.round((1 / d.proporcion) * 10) / 10;

  return veces === null
    ? `No entrenaste ${d.rezagado} en estas semanas, y ${d.lider} se llevo la mayor parte.`
    : `Estas entrenando ${d.lider} ${veces} veces mas que ${d.rezagado}.`;
}
