export const MINUTOS_POR_SERIE = 2;

export function diaDeLaSemana(fecha: Date): number {
  const dia = fecha.getDay();
  return dia === 0 ? 7 : dia;
}

export function inicioDeSemanaDe(fecha: Date): Date {
  const copia = new Date(fecha);
  copia.setDate(copia.getDate() - (diaDeLaSemana(copia) - 1));
  copia.setHours(0, 0, 0, 0);
  return copia;
}

export function proximoDia(dias: number[], hoy: number): number | null {
  if (dias.length === 0) return null;

  const ordenados = [...new Set(dias)].sort((a, b) => a - b);
  return ordenados.find((d) => d > hoy) ?? ordenados[0];
}

export function diasHasta(desde: number, hasta: number): number {
  const diferencia = hasta - desde;
  return diferencia > 0 ? diferencia : diferencia + 7;
}

export function minutosEstimados(series: number[]): number {
  const total = series.reduce((suma, s) => suma + s, 0);
  return total * MINUTOS_POR_SERIE;
}

export function sesionesDeLaSemana(fechas: Date[], ahora: Date = new Date()): number {
  const lunes = inicioDeSemanaDe(ahora);
  const dias = new Set<string>();

  for (const fecha of fechas) {
    if (fecha >= lunes) dias.add(fecha.toDateString());
  }

  return dias.size;
}

export function calcularRacha(fechas: Date[], ahora: Date = new Date()): number {
  if (fechas.length === 0) return 0;

  const semanas = new Set<number>();
  for (const fecha of fechas) {
    semanas.add(inicioDeSemanaDe(fecha).getTime());
  }

  const semanaActual = inicioDeSemanaDe(ahora).getTime();
  const UNA_SEMANA = 7 * 24 * 60 * 60 * 1000;

  let racha = 0;
  let cursor = semanas.has(semanaActual) ? semanaActual : semanaActual - UNA_SEMANA;

  while (semanas.has(cursor)) {
    racha++;
    cursor -= UNA_SEMANA;
  }

  return racha;
}

export type Semana = { inicio: Date; etiqueta: string };

export function ultimasSemanas(cuantas: number, ahora: Date = new Date()): Semana[] {
  const UNA_SEMANA = 7 * 24 * 60 * 60 * 1000;
  const actual = inicioDeSemanaDe(ahora);
  const salida: Semana[] = [];

  for (let i = cuantas - 1; i >= 0; i--) {
    const inicio = new Date(actual.getTime() - i * UNA_SEMANA);
    salida.push({
      inicio,
      etiqueta: `${inicio.getDate()}/${inicio.getMonth() + 1}`,
    });
  }

  return salida;
}

export function contarPorSemana(fechas: Date[], semanas: Semana[]): number[] {
  const UNA_SEMANA = 7 * 24 * 60 * 60 * 1000;

  return semanas.map((semana) => {
    const fin = semana.inicio.getTime() + UNA_SEMANA;
    const dias = new Set<string>();

    for (const fecha of fechas) {
      const t = fecha.getTime();
      if (t >= semana.inicio.getTime() && t < fin) dias.add(fecha.toDateString());
    }

    return dias.size;
  });
}
