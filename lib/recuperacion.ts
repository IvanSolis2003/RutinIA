import { GRUPOS, type Grupo } from "./volumen";

// Un grupo vuelve al 100% a los siete dias. Antes de eso la recuperacion sube
// de forma lineal desde el dia del entrenamiento.
export const DIAS_HASTA_RECUPERAR = 7;

// Debajo de esto conviene no cargarle mas volumen encima.
export const UMBRAL_FRESCO = 0.65;

export type UltimoTrabajo = { grupo: string; fecha: Date };

export type Recuperacion = { grupo: string; porcentaje: number; dias: number | null };

export function recuperacionDe(ultima: Date | null, ahora: Date): number {
  if (!ultima) return 1;

  const dias = (ahora.getTime() - ultima.getTime()) / (24 * 60 * 60 * 1000);

  if (dias <= 0) return 0;
  if (dias >= DIAS_HASTA_RECUPERAR) return 1;

  return Math.round((dias / DIAS_HASTA_RECUPERAR) * 100) / 100;
}

export function calcularRecuperacion(
  trabajos: UltimoTrabajo[],
  ahora: Date = new Date()
): Recuperacion[] {
  const ultimaPorGrupo = new Map<string, Date>();

  for (const t of trabajos) {
    const previa = ultimaPorGrupo.get(t.grupo);
    if (!previa || t.fecha > previa) ultimaPorGrupo.set(t.grupo, t.fecha);
  }

  return GRUPOS.map((grupo) => {
    const ultima = ultimaPorGrupo.get(grupo) ?? null;

    return {
      grupo,
      porcentaje: recuperacionDe(ultima, ahora),
      dias: ultima
        ? Math.floor((ahora.getTime() - ultima.getTime()) / (24 * 60 * 60 * 1000))
        : null,
    };
  }).sort((a, b) => b.porcentaje - a.porcentaje);
}

export function estaFresco(r: Recuperacion): boolean {
  return r.porcentaje >= UMBRAL_FRESCO;
}

// Orden de prioridad para armar un dia: primero lo mas recuperado. Sirve para
// que el motor reparta volumen hacia lo que esta descansado.
export function gruposPorFrescura(recuperacion: Recuperacion[]): Grupo[] {
  return recuperacion.map((r) => r.grupo as Grupo);
}

export function rotularRecuperacion(r: Recuperacion): string {
  if (r.dias === null) return "sin entrenar todavia";
  if (r.porcentaje >= 1) return "listo";
  if (r.dias === 0) return "entrenado hoy";
  return r.dias === 1 ? "hace 1 dia" : `hace ${r.dias} dias`;
}
