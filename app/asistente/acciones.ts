"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirUsuarioId } from "@/lib/sesion";
import { LIMITE_GLOBAL_DIARIO, LIMITE_DIARIO, preguntar, type Turno } from "@/lib/gemini";

export type Restantes = { restantes: number; limitadoPorLaBolsa: boolean };

export type Resultado =
  | { ok: true; texto: string; restantes: number }
  | { ok: false; error: string };

const TURNOS_DE_CONTEXTO = 10;
const LARGO_MAXIMO = 1000;

function inicioDelDia(): Date {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return hoy;
}

export async function contarUsadosHoy(userId: string): Promise<number> {
  return prisma.assistantConversation.count({
    where: { userId, role: "user", createdAt: { gte: inicioDelDia() } },
  });
}

export async function contarGlobalesHoy(): Promise<number> {
  return prisma.assistantConversation.count({
    where: { role: "user", createdAt: { gte: inicioDelDia() } },
  });
}

// Lo que de verdad le queda a esta persona: lo suyo o lo que quede en la
// bolsa compartida, lo que sea menor.
export async function contarRestantes(userId: string): Promise<Restantes> {
  const [propios, globales] = await Promise.all([contarUsadosHoy(userId), contarGlobalesHoy()]);

  const mios = Math.max(0, LIMITE_DIARIO - propios);
  const deTodos = Math.max(0, LIMITE_GLOBAL_DIARIO - globales);

  return {
    restantes: Math.min(mios, deTodos),
    limitadoPorLaBolsa: deTodos < mios,
  };
}

export async function enviarMensaje(texto: string): Promise<Resultado> {
  const userId = await exigirUsuarioId();
  const limpio = texto.trim();

  if (limpio.length === 0) {
    return { ok: false, error: "Escribe una pregunta." };
  }

  if (limpio.length > LARGO_MAXIMO) {
    return { ok: false, error: `La pregunta no puede pasar de ${LARGO_MAXIMO} caracteres.` };
  }

  const antes = await contarRestantes(userId);

  if (antes.restantes <= 0) {
    return {
      ok: false,
      error: antes.limitadoPorLaBolsa
        ? "El asistente agoto su cuota compartida por hoy. Abajo tienes las respuestas a las dudas mas comunes."
        : "Agotaste tus mensajes de hoy. Abajo tienes las respuestas a las dudas mas comunes.",
    };
  }

  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      level: true,
      goal: true,
      age: true,
      heightCm: true,
      weightKg: true,
      equipment: { select: { equipment: { select: { name: true } } } },
    },
  });

  if (!usuario) {
    return { ok: false, error: "No encontramos tu perfil." };
  }

  const rutina = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: {
      exercises: {
        orderBy: { dayOfWeek: "asc" },
        include: { exercise: { select: { name: true } } },
      },
    },
  });

  const porDia = new Map<number, string[]>();

  for (const ejercicio of rutina?.exercises ?? []) {
    const actual = porDia.get(ejercicio.dayOfWeek) ?? [];
    actual.push(ejercicio.exercise.name);
    porDia.set(ejercicio.dayOfWeek, actual);
  }

  const previos = await prisma.assistantConversation.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: TURNOS_DE_CONTEXTO,
  });

  const historial: Turno[] = previos
    .reverse()
    .map((turno) => ({ rol: turno.role === "user" ? "user" : "assistant", texto: turno.content }));

  historial.push({ rol: "user", texto: limpio });

  const respuesta = await preguntar(historial, {
    nivel: usuario.level,
    objetivo: usuario.goal,
    edad: usuario.age,
    alturaCm: usuario.heightCm,
    pesoKg: usuario.weightKg,
    equipamiento: usuario.equipment.map((e) => e.equipment.name),
    rutina: [...porDia.entries()].map(([dia, ejercicios]) => ({ dia, ejercicios })),
  });

  if (!respuesta.ok) {
    return { ok: false, error: respuesta.error };
  }

  await prisma.assistantConversation.createMany({
    data: [
      { userId, role: "user", content: limpio },
      { userId, role: "assistant", content: respuesta.texto },
    ],
  });

  revalidatePath("/asistente");

  const despues = await contarRestantes(userId);

  return { ok: true, texto: respuesta.texto, restantes: despues.restantes };
}

export async function borrarConversacion(): Promise<{ ok: true }> {
  const userId = await exigirUsuarioId();
  await prisma.assistantConversation.deleteMany({ where: { userId } });
  revalidatePath("/asistente");
  return { ok: true };
}
