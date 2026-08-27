export const DESCANSO_POR_OBJETIVO: Record<string, number> = {
  fuerza: 180,
  hipertrofia: 90,
  perdida_grasa: 45,
  resistencia: 45,
};

export const DESCANSO_POR_DEFECTO = 90;

export function descansoDe(objetivo: string): number {
  return DESCANSO_POR_OBJETIVO[objetivo] ?? DESCANSO_POR_DEFECTO;
}

export function formatearTiempo(segundos: number): string {
  const seguros = Math.max(0, Math.round(segundos));
  const minutos = Math.floor(seguros / 60);
  const resto = seguros % 60;
  return `${minutos}:${String(resto).padStart(2, "0")}`;
}
