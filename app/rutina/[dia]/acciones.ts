"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirUsuarioId } from "@/lib/sesion";
import {
  objetivoConDescarga,
  siguienteObjetivo,
  type RegistroHistorico,
} from "@/lib/progresion";
import { esPrescribible } from "@/lib/motor-rutinas";
import { comoMedida } from "@/lib/medidas";
import { agruparSerie } from "@/lib/series";

export type SerieEnviada = {
  routineExerciseId: string;
  serie: number;
  repsDone: string;
  kgUsed: string;
};

export type Resultado = { ok: true } | { ok: false; error: string };

function aEntero(valor: string, minimo: number, maximo: number): number | null {
  const numero = Number.parseInt(valor, 10);
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) return null;
  return numero;
}

function aDecimalOpcional(valor: string, maximo: number): number | null | "invalido" {
  const limpio = valor.trim();
  if (limpio === "") return null;

  const numero = Number.parseFloat(limpio.replace(",", "."));
  if (!Number.isFinite(numero) || numero < 0 || numero > maximo) return "invalido";

  return numero;
}

export async function registrarSesion(
  dayOfWeek: number,
  series: SerieEnviada[],
  notas: string
): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  const rutina = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: {
      exercises: {
        where: { dayOfWeek: dayOfWeek },
        include: { exercise: { select: { tipoMedida: true } } },
      },
    },
  });

  if (!rutina) {
    return { ok: false, error: "No tienes una rutina activa." };
  }

  const porId = new Map(rutina.exercises.map((e) => [e.id, e]));
  const validadas: {
    routineExercise: (typeof rutina.exercises)[number];
    serie: number;
    repsDone: number;
    kgUsed: number | null;
  }[] = [];

  for (const registro of series) {
    const routineExercise = porId.get(registro.routineExerciseId);

    if (!routineExercise) {
      return { ok: false, error: "Hay un ejercicio que no pertenece a este dia." };
    }

    if (!Number.isInteger(registro.serie) || registro.serie < 1 || registro.serie > 20) {
      return { ok: false, error: "El numero de serie no es valido." };
    }

    // Un isometrico puede llegar a 180 segundos de objetivo, asi que el tope
    // de 100 que sirve para repeticiones lo dejaria sin poder registrarse.
    const enSegundos = comoMedida(routineExercise.exercise.tipoMedida) === "segundos";
    const tope = enSegundos ? 600 : 100;
    const repsDone = aEntero(registro.repsDone, 1, tope);

    if (repsDone === null) {
      return {
        ok: false,
        error: enSegundos
          ? `Los segundos tienen que estar entre 1 y ${tope}.`
          : `Las repeticiones tienen que estar entre 1 y ${tope}.`,
      };
    }

    const kgUsed = aDecimalOpcional(registro.kgUsed, 500);
    if (kgUsed === "invalido") {
      return { ok: false, error: "El peso tiene que estar entre 0 y 500 kg." };
    }

    validadas.push({ routineExercise, serie: registro.serie, repsDone, kgUsed });
  }

  if (validadas.length === 0) {
    return { ok: false, error: "Marca al menos una serie antes de guardar." };
  }

  const duplicadas = new Set(validadas.map((v) => `${v.routineExercise.id}:${v.serie}`));
  if (duplicadas.size !== validadas.length) {
    return { ok: false, error: "Llego una serie repetida." };
  }

  // Agrupamos por ejercicio para que la progresion siga razonando por sesion.
  const porEjercicio = new Map<string, typeof validadas>();
  for (const v of validadas) {
    porEjercicio.set(v.routineExercise.id, [...(porEjercicio.get(v.routineExercise.id) ?? []), v]);
  }

  const sesion = await prisma.workoutSession.create({
    data: {
      userId,
      routineId: rutina.id,
      completed: true,
      notes: notas.trim() || null,
      logs: {
        create: validadas.map((v) => ({
          exerciseId: v.routineExercise.exerciseId,
          serie: v.serie,
          // setsDone queda en 1 porque cada fila ya es una serie; lo que antes
          // era el total ahora sale de contar las filas.
          setsDone: 1,
          repsDone: v.repsDone,
          kgUsed: v.kgUsed,
        })),
      },
    },
  });

  for (const [, seriesDelEjercicio] of porEjercicio) {
    const routineExercise = seriesDelEjercicio[0].routineExercise;
    const ultimo: RegistroHistorico = agruparSerie(seriesDelEjercicio);

    const nuevo = siguienteObjetivo(
      {
        targetSets: routineExercise.targetSets,
        targetReps: routineExercise.targetReps,
        targetKg: routineExercise.targetKg,
      },
      ultimo,
      comoMedida(routineExercise.exercise.tipoMedida)
    );

    await prisma.routineExercise.update({
      where: { id: routineExercise.id },
      data: {
        targetSets: nuevo.targetSets,
        targetReps: nuevo.targetReps,
        targetKg: nuevo.targetKg,
      },
    });
  }

  revalidatePath("/rutina");
  revalidatePath(`/rutina/${dayOfWeek}`);

  return sesion ? { ok: true } : { ok: false, error: "No se pudo guardar la sesion." };
}

export async function aplicarDescarga(routineExerciseId: string): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  const objetivo = await prisma.routineExercise.findFirst({
    where: { id: routineExerciseId, routine: { userId } },
  });

  if (!objetivo) {
    return { ok: false, error: "Ese ejercicio no es tuyo." };
  }

  if (objetivo.targetKg === null || objetivo.targetKg <= 0) {
    return {
      ok: false,
      error: "Este ejercicio es a peso corporal, prueba cambiandolo por otro.",
    };
  }

  const conDescarga = objetivoConDescarga({
    targetSets: objetivo.targetSets,
    targetReps: objetivo.targetReps,
    targetKg: objetivo.targetKg,
  });

  await prisma.routineExercise.update({
    where: { id: objetivo.id },
    data: { targetKg: conDescarga.targetKg },
  });

  revalidatePath("/rutina");
  revalidatePath(`/rutina/${objetivo.dayOfWeek}`);

  return { ok: true };
}

export type Cambio =
  | { ok: true; nombre: string; descartado: string | null }
  | { ok: false; error: string };

export async function cambiarEjercicio(
  routineExerciseId: string,
  paraSiempre = false
): Promise<Cambio> {
  const userId = await exigirUsuarioId();

  const linea = await prisma.routineExercise.findUnique({
    where: { id: routineExerciseId },
    select: {
      exerciseId: true,
      dayOfWeek: true,
      routine: { select: { id: true, userId: true } },
      exercise: { select: { muscleGroup: true, name: true } },
    },
  });

  if (!linea || linea.routine.userId !== userId) {
    return { ok: false, error: "Ese ejercicio no es de tu rutina." };
  }

  const equipamiento = await prisma.userEquipment.findMany({
    where: { userId },
    select: { equipmentId: true },
  });

  if (equipamiento.length === 0) {
    return { ok: false, error: "Primero elige tu equipamiento en tu perfil." };
  }

  const mismoDia = await prisma.routineExercise.findMany({
    where: { routineId: linea.routine.id, dayOfWeek: linea.dayOfWeek },
    select: { exerciseId: true },
  });

  const excluidos = await prisma.ejercicioExcluido.findMany({
    where: { userId },
    select: { exerciseId: true },
  });

  const fuera = new Set([
    ...mismoDia.map((e) => e.exerciseId),
    ...excluidos.map((e) => e.exerciseId),
  ]);

  const candidatos = await prisma.exercise.findMany({
    where: {
      muscleGroup: linea.exercise.muscleGroup,
      id: { notIn: [...fuera] },
      equipment: { some: { equipmentId: { in: equipamiento.map((e) => e.equipmentId) } } },
    },
    select: { id: true, name: true, imageUrl: true },
  });

  const posibles = candidatos.filter((c) => esPrescribible(c.name));

  if (posibles.length === 0) {
    return {
      ok: false,
      error: `No nos queda otro ejercicio de ${linea.exercise.muscleGroup} que puedas hacer. Revisa tu equipamiento o los ejercicios que descartaste en tu perfil.`,
    };
  }

  // Preferimos los que tienen imagen: solo un tercio del catalogo la tiene, y
  // sin foto es mas dificil saber como se hace el movimiento.
  const conImagen = posibles.filter((c) => c.imageUrl !== null);
  const pozo = conImagen.length > 0 ? conImagen : posibles;
  const elegido = pozo[Math.floor(Math.random() * pozo.length)];

  // Solo lo descartamos despues de saber que hay reemplazo: si no, alguien
  // podria quedarse sin ejercicio y con el descarte igual guardado.
  if (paraSiempre) {
    await prisma.ejercicioExcluido.upsert({
      where: { userId_exerciseId: { userId, exerciseId: linea.exerciseId } },
      create: { userId, exerciseId: linea.exerciseId },
      update: {},
    });
  }

  await prisma.routineExercise.update({
    where: { id: routineExerciseId },
    data: { exerciseId: elegido.id },
  });

  revalidatePath(`/rutina/${linea.dayOfWeek}`);
  revalidatePath("/rutina");
  revalidatePath("/perfil");

  return {
    ok: true,
    nombre: elegido.name,
    descartado: paraSiempre ? linea.exercise.name : null,
  };
}

export type Descarte = { ok: true; nombre: string } | { ok: false; error: string };

export async function recuperarEjercicio(exerciseId: string): Promise<Descarte> {
  const userId = await exigirUsuarioId();

  const ejercicio = await prisma.exercise.findUnique({
    where: { id: exerciseId },
    select: { name: true },
  });

  if (!ejercicio) {
    return { ok: false, error: "Ese ejercicio ya no existe." };
  }

  const { count } = await prisma.ejercicioExcluido.deleteMany({
    where: { userId, exerciseId },
  });

  if (count === 0) {
    return { ok: false, error: "Ese ejercicio no estaba descartado." };
  }

  revalidatePath("/perfil");

  return { ok: true, nombre: ejercicio.name };
}
