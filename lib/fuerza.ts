export type Serie = {
  repsDone: number;
  kgUsed: number | null;
};

// Brzycki se dispara al pasar de una docena de repeticiones: en 37 el divisor
// llega a cero. Por encima de este tope la estimacion deja de significar algo.
export const REPS_MAXIMAS_FIABLES = 12;

export function unaRepeticionMaxima(kg: number, reps: number): number | null {
  if (!Number.isFinite(kg) || kg <= 0) return null;
  if (!Number.isInteger(reps) || reps < 1) return null;
  if (reps === 1) return redondear(kg);
  if (reps > REPS_MAXIMAS_FIABLES) return null;

  const divisor = 1.0278 - 0.0278 * reps;
  if (divisor <= 0) return null;

  return redondear(kg / divisor);
}

function redondear(valor: number): number {
  return Math.round(valor * 10) / 10;
}

export function fuerzaDeSerie(serie: Serie): number | null {
  if (serie.kgUsed === null) return null;
  return unaRepeticionMaxima(serie.kgUsed, serie.repsDone);
}

export function mejorFuerza(series: Serie[]): number | null {
  const estimaciones = series
    .map(fuerzaDeSerie)
    .filter((v): v is number => v !== null);

  return estimaciones.length > 0 ? Math.max(...estimaciones) : null;
}

export function variacion(desde: number, hasta: number): number {
  if (desde <= 0) return 0;
  return Math.round(((hasta - desde) / desde) * 100);
}

export function rotularVariacion(porcentaje: number): string {
  if (porcentaje > 0) return `+${porcentaje}%`;
  if (porcentaje < 0) return `${porcentaje}%`;
  return "igual";
}
