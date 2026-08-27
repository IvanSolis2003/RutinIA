import { INCREMENTO_SEGUNDOS, TOPE_SEGUNDOS, type TipoMedida } from "./medidas";

export type RegistroHistorico = {
  setsDone: number;
  repsDone: number;
  kgUsed: number | null;
};

export type Objetivo = {
  targetSets: number;
  targetReps: number;
  targetKg: number | null;
};

export const INCREMENTO_KG = 2.5;
export const INCREMENTO_REPS = 1;
export const TOPE_REPS = 30;
export const SESIONES_PARA_ESTANCAMIENTO = 3;
export const PORCENTAJE_DESCARGA = 0.9;

export function cargaDeSesion(registro: RegistroHistorico): number {
  const base = registro.setsDone * registro.repsDone;
  return registro.kgUsed && registro.kgUsed > 0 ? base * registro.kgUsed : base;
}

export function cumplioObjetivo(registro: RegistroHistorico, objetivo: Objetivo): boolean {
  return registro.setsDone >= objetivo.targetSets && registro.repsDone >= objetivo.targetReps;
}

export function siguienteObjetivo(
  objetivo: Objetivo,
  ultimo: RegistroHistorico | null,
  tipo: TipoMedida = "reps"
): Objetivo {
  if (!ultimo || !cumplioObjetivo(ultimo, objetivo)) {
    return objetivo;
  }

  // En un isometrico se progresa aguantando mas tiempo, no agregando carga:
  // sumar 1 segundo seria imperceptible y el tope de 30 repeticiones dejaria
  // la plancha estancada en medio minuto.
  if (tipo === "segundos") {
    return {
      targetSets: objetivo.targetSets,
      targetReps: Math.min(objetivo.targetReps + INCREMENTO_SEGUNDOS, TOPE_SEGUNDOS),
      targetKg: objetivo.targetKg,
    };
  }

  if (ultimo.kgUsed !== null && ultimo.kgUsed > 0) {
    return {
      targetSets: objetivo.targetSets,
      targetReps: objetivo.targetReps,
      targetKg: Number((ultimo.kgUsed + INCREMENTO_KG).toFixed(2)),
    };
  }

  return {
    targetSets: objetivo.targetSets,
    targetReps: Math.min(objetivo.targetReps + INCREMENTO_REPS, TOPE_REPS),
    targetKg: objetivo.targetKg,
  };
}

export function detectarEstancamiento(historial: RegistroHistorico[]): boolean {
  if (historial.length < SESIONES_PARA_ESTANCAMIENTO) return false;

  const recientes = historial.slice(0, SESIONES_PARA_ESTANCAMIENTO);
  const cargaActual = cargaDeSesion(recientes[0]);
  const mejorPrevia = Math.max(...recientes.slice(1).map(cargaDeSesion));

  return cargaActual <= mejorPrevia;
}

export function objetivoConDescarga(objetivo: Objetivo): Objetivo {
  if (objetivo.targetKg === null || objetivo.targetKg <= 0) {
    return objetivo;
  }

  return {
    targetSets: objetivo.targetSets,
    targetReps: objetivo.targetReps,
    targetKg: Number((objetivo.targetKg * PORCENTAJE_DESCARGA).toFixed(2)),
  };
}
