"use server";

import { prisma } from "@/lib/prisma";
import { exigirUsuarioId } from "@/lib/sesion";
import { VALORES_NIVEL, VALORES_OBJETIVO } from "@/lib/opciones";
import { diasValidos, duracionValida, MINIMO_DIAS, MAXIMO_DIAS } from "@/lib/motor-rutinas";

export type DatosPerfil = {
  name: string;
  age: string;
  heightCm: string;
  weightKg: string;
  level: string;
  goal: string;
  dias: number[];
  minutos: number;
};

export type Resultado = { ok: true } | { ok: false; error: string };

function aEntero(valor: string, minimo: number, maximo: number): number | null {
  const numero = Number.parseInt(valor, 10);
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) return null;
  return numero;
}

function aDecimal(valor: string, minimo: number, maximo: number): number | null {
  const numero = Number.parseFloat(valor.replace(",", "."));
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) return null;
  return numero;
}

export async function guardarPerfil(datos: DatosPerfil): Promise<Resultado> {
  const userId = await exigirUsuarioId();

  if (!VALORES_NIVEL.includes(datos.level)) {
    return { ok: false, error: "Elige tu nivel." };
  }

  if (!VALORES_OBJETIVO.includes(datos.goal)) {
    return { ok: false, error: "Elige tu objetivo." };
  }

  if (!diasValidos(datos.dias)) {
    return {
      ok: false,
      error: `Elige entre ${MINIMO_DIAS} y ${MAXIMO_DIAS} dias para entrenar.`,
    };
  }

  if (!duracionValida(datos.minutos)) {
    return { ok: false, error: "Elige cuanto tiempo tienes por sesion." };
  }

  const age = datos.age ? aEntero(datos.age, 12, 100) : null;
  if (datos.age && age === null) {
    return { ok: false, error: "La edad tiene que estar entre 12 y 100." };
  }

  const heightCm = datos.heightCm ? aEntero(datos.heightCm, 100, 250) : null;
  if (datos.heightCm && heightCm === null) {
    return { ok: false, error: "La altura tiene que estar entre 100 y 250 cm." };
  }

  const weightKg = datos.weightKg ? aDecimal(datos.weightKg, 30, 300) : null;
  if (datos.weightKg && weightKg === null) {
    return { ok: false, error: "El peso tiene que estar entre 30 y 300 kg." };
  }

  const name = datos.name.trim() || null;

  await prisma.user.update({
    where: { id: userId },
    data: {
      name,
      age,
      heightCm,
      weightKg,
      level: datos.level,
      goal: datos.goal,
      diasEntrenamiento: [...datos.dias].sort((a, b) => a - b),
      minutosPorSesion: datos.minutos,
    },
  });

  return { ok: true };
}
