import { MINUTOS_POR_SERIE } from "./resumen";
import { SERIES_ISOMETRICAS, segundosDe } from "./medidas";

export type EjercicioDisponible = {
  id: string;
  name: string;
  muscleGroup: string;
  tipoMedida?: string;
};

export const PALABRAS_NO_PRESCRIBIBLES = [
  "estiramiento",
  "estiramientos",
  "stretch",
  "stretching",
  "respiracion",
  "respiración",
  "breathing",
  "breath",
  "movilidad",
  "mobility",
  "foam roll",
  "automasaje",
  "calentamiento",
  "warm-up",
  "warm up",
  "rotacion de cabeza",
  "rotación de cabeza",
  "cat cow",
  "gato-camello",
  "gato camello",
  "postura",
  "relajacion",
  "relajación",
];

export function esPrescribible(nombre: string): boolean {
  const normalizado = nombre.toLowerCase();
  return !PALABRAS_NO_PRESCRIBIBLES.some((palabra) => normalizado.includes(palabra));
}

export type EjercicioPlanificado = {
  exerciseId: string;
  dayOfWeek: number;
  targetSets: number;
  targetReps: number;
};

export type Plan = {
  diasPorSemana: number;
  ejercicios: EjercicioPlanificado[];
};

export const DIAS_POR_NIVEL: Record<string, number> = {
  principiante: 3,
  intermedio: 4,
  avanzado: 5,
};

export const CARGA_POR_OBJETIVO: Record<string, { series: number; repeticiones: number }> = {
  fuerza: { series: 5, repeticiones: 5 },
  hipertrofia: { series: 4, repeticiones: 10 },
  perdida_grasa: { series: 3, repeticiones: 15 },
  resistencia: { series: 3, repeticiones: 20 },
};

export const SPLITS: Record<number, string[][]> = {
  2: [
    ["pierna", "pecho", "espalda", "hombro", "core"],
    ["pierna", "espalda", "pecho", "brazo", "core"],
  ],
  3: [
    ["pierna", "pecho", "espalda", "hombro", "core"],
    ["pierna", "espalda", "pecho", "brazo", "core"],
    ["pierna", "pecho", "espalda", "hombro", "brazo"],
  ],
  4: [
    ["pecho", "espalda", "hombro"],
    ["pierna", "core"],
    ["espalda", "pecho", "brazo"],
    ["pierna", "hombro", "core"],
  ],
  5: [
    ["pecho", "hombro"],
    ["espalda", "brazo"],
    ["pierna", "core"],
    ["hombro", "brazo"],
    ["pierna", "pecho", "espalda"],
  ],
  6: [
    ["pecho", "hombro", "brazo"],
    ["espalda", "brazo"],
    ["pierna", "core"],
    ["pecho", "hombro"],
    ["espalda", "brazo", "core"],
    ["pierna", "core"],
  ],
};

export const MINIMO_DIAS = 2;
export const MAXIMO_DIAS = 6;

export const DURACIONES = [30, 45, 60, 75] as const;
export const DURACION_POR_DEFECTO = 45;
export const MAXIMO_VUELTAS = 3;

export function duracionValida(minutos: number): boolean {
  return (DURACIONES as readonly number[]).includes(minutos);
}

// Cuantos ejercicios caben en el tiempo disponible, sabiendo que cada serie
// se estima en MINUTOS_POR_SERIE.
export function ejerciciosQueCaben(minutos: number, seriesPorEjercicio: number): number {
  const porEjercicio = seriesPorEjercicio * MINUTOS_POR_SERIE;
  if (porEjercicio <= 0) return Number.POSITIVE_INFINITY;
  return Math.max(1, Math.floor(minutos / porEjercicio));
}

export function diasValidos(dias: number[]): boolean {
  if (dias.length < MINIMO_DIAS || dias.length > MAXIMO_DIAS) return false;
  if (new Set(dias).size !== dias.length) return false;
  return dias.every((d) => Number.isInteger(d) && d >= 1 && d <= 7);
}

export const DIAS_CALENDARIO: Record<number, number[]> = {
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 5, 6],
};

function mezclar<T>(lista: T[]): T[] {
  const copia = [...lista];

  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }

  return copia;
}

function agruparPorMusculo(
  ejercicios: EjercicioDisponible[]
): Map<string, EjercicioDisponible[]> {
  const grupos = new Map<string, EjercicioDisponible[]>();

  for (const ejercicio of ejercicios) {
    const actual = grupos.get(ejercicio.muscleGroup) ?? [];
    actual.push(ejercicio);
    grupos.set(ejercicio.muscleGroup, actual);
  }

  for (const [grupo, lista] of grupos) {
    grupos.set(grupo, mezclar(lista));
  }

  return grupos;
}

// Reordena los grupos de un dia poniendo primero los mas descansados. Como el
// presupuesto de tiempo recorta por el final, lo que se cae es lo fatigado.
export function ordenarPorFrescura(grupos: string[], frescura: string[]): string[] {
  if (frescura.length === 0) return grupos;

  const posicion = new Map(frescura.map((g, i) => [g, i]));

  return [...grupos].sort(
    (a, b) => (posicion.get(a) ?? Number.MAX_SAFE_INTEGER) - (posicion.get(b) ?? Number.MAX_SAFE_INTEGER)
  );
}

export function generarPlan(
  nivel: string,
  objetivo: string,
  disponibles: EjercicioDisponible[],
  diasElegidos?: number[],
  minutosPorSesion?: number | null,
  frescura: string[] = []
): Plan {
  // Si la persona nos dijo cuando puede entrenar, mandan sus dias. Si no,
  // caemos en la regla vieja de deducirlos del nivel de experiencia.
  const elegidos =
    diasElegidos && diasValidos(diasElegidos)
      ? [...diasElegidos].sort((a, b) => a - b)
      : null;

  const diasPorSemana = elegidos
    ? elegidos.length
    : DIAS_POR_NIVEL[nivel] ?? DIAS_POR_NIVEL.principiante;

  const carga = CARGA_POR_OBJETIVO[objetivo] ?? CARGA_POR_OBJETIVO.hipertrofia;
  const split = SPLITS[diasPorSemana];
  const calendario = elegidos ?? DIAS_CALENDARIO[diasPorSemana];
  const prescribibles = disponibles.filter((ejercicio) => esPrescribible(ejercicio.name));
  const porMusculo = agruparPorMusculo(
    prescribibles.length > 0 ? prescribibles : disponibles
  );
  const cursor = new Map<string, number>();
  const ejercicios: EjercicioPlanificado[] = [];

  // El split lista los grupos en orden de importancia, asi que recortar por
  // el final deja lo principal del dia y saca lo accesorio.
  const tope =
    minutosPorSesion && duracionValida(minutosPorSesion)
      ? ejerciciosQueCaben(minutosPorSesion, carga.series)
      : Number.POSITIVE_INFINITY;

  // Con un presupuesto de tiempo damos mas de una vuelta a los grupos del dia:
  // si el split se queda corto, elegir 75 minutos daria lo mismo que elegir 45.
  const vueltas = tope === Number.POSITIVE_INFINITY ? 1 : MAXIMO_VUELTAS;

  for (let indiceDia = 0; indiceDia < split.length; indiceDia++) {
    const dayOfWeek = calendario[indiceDia];
    const usadosHoy = new Set<string>();

    const grupos = ordenarPorFrescura(split[indiceDia], frescura);

    for (let vuelta = 0; vuelta < vueltas; vuelta++) {
      let agregoAlguno = false;

      for (const grupo of grupos) {
        if (usadosHoy.size >= tope) break;

        const pool = porMusculo.get(grupo);
        if (!pool || pool.length === 0) continue;

        let posicion = cursor.get(grupo) ?? 0;
        let elegido: EjercicioDisponible | null = null;

        for (let intento = 0; intento < pool.length; intento++) {
          const candidato = pool[(posicion + intento) % pool.length];

          if (!usadosHoy.has(candidato.id)) {
            elegido = candidato;
            posicion = posicion + intento + 1;
            break;
          }
        }

        if (!elegido) continue;

        cursor.set(grupo, posicion);
        usadosHoy.add(elegido.id);
        agregoAlguno = true;

        const enSegundos = elegido.tipoMedida === "segundos";

        ejercicios.push({
          exerciseId: elegido.id,
          dayOfWeek,
          targetSets: enSegundos ? SERIES_ISOMETRICAS : carga.series,
          targetReps: enSegundos ? segundosDe(objetivo) : carga.repeticiones,
        });
      }

      if (!agregoAlguno || usadosHoy.size >= tope) break;
    }
  }

  return { diasPorSemana, ejercicios };
}

export function inicioDeSemana(fecha: Date): Date {
  const copia = new Date(fecha);
  const dia = copia.getDay();
  const desplazamiento = dia === 0 ? -6 : 1 - dia;

  copia.setDate(copia.getDate() + desplazamiento);
  copia.setHours(0, 0, 0, 0);

  return copia;
}
