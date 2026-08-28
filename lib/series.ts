import type { RegistroHistorico } from "./progresion";

export type SerieRegistrada = {
  exerciseId: string;
  sessionId: string;
  repsDone: number;
  kgUsed: number | null;
};

// Al pasar a registrar serie por serie, un ejercicio deja de ser una fila y
// pasa a ser varias. La progresion sigue razonando por ejercicio y sesion, asi
// que aqui volvemos a juntarlas.
//
// Las repeticiones se colapsan con el minimo a proposito: cumplioObjetivo
// pregunta si alcanzaste el objetivo, y eso solo es cierto si lo alcanzaste en
// todas las series, no en la mejor.
export function agruparSerie(series: { repsDone: number; kgUsed: number | null }[]): RegistroHistorico {
  const conPeso = series
    .map((s) => s.kgUsed)
    .filter((kg): kg is number => kg !== null);

  return {
    setsDone: series.length,
    repsDone: series.length > 0 ? Math.min(...series.map((s) => s.repsDone)) : 0,
    kgUsed: conPeso.length > 0 ? Math.max(...conPeso) : null,
  };
}

export type HistorialPorEjercicio = Map<string, RegistroHistorico[]>;

// Devuelve, por ejercicio, un registro por sesion, de la mas reciente a la mas
// antigua. Las series ya deben venir ordenadas por fecha descendente.
export function historialDeSeries(series: SerieRegistrada[]): HistorialPorEjercicio {
  const porEjercicioYSesion = new Map<string, Map<string, typeof series>>();

  for (const serie of series) {
    const sesiones = porEjercicioYSesion.get(serie.exerciseId) ?? new Map();
    sesiones.set(serie.sessionId, [...(sesiones.get(serie.sessionId) ?? []), serie]);
    porEjercicioYSesion.set(serie.exerciseId, sesiones);
  }

  const historial: HistorialPorEjercicio = new Map();

  for (const [exerciseId, sesiones] of porEjercicioYSesion) {
    historial.set(exerciseId, [...sesiones.values()].map(agruparSerie));
  }

  return historial;
}
