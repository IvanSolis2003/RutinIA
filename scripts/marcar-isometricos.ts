import { prisma } from "../lib/prisma";
import { medidaDe, segundosDe, SERIES_ISOMETRICAS } from "../lib/medidas";

// Un objetivo escrito como repeticiones nunca llega a estos valores: los
// isometricos arrancan en 30 segundos. Por debajo, el numero es de la epoca
// en que estos ejercicios se prescribian mal.
const UMBRAL_REPS = 25;

const ejercicios = await prisma.exercise.findMany({
  select: { id: true, name: true, tipoMedida: true },
});

const porCorregir = ejercicios
  .map((e) => ({ ...e, deberia: medidaDe(e.name) }))
  .filter((e) => e.deberia !== e.tipoMedida);

for (const ejercicio of porCorregir) {
  await prisma.exercise.update({
    where: { id: ejercicio.id },
    data: { tipoMedida: ejercicio.deberia },
  });
  console.log(`  ${ejercicio.tipoMedida} -> ${ejercicio.deberia}  ${ejercicio.name}`);
}

const enSegundos = await prisma.exercise.count({ where: { tipoMedida: "segundos" } });
console.log(
  porCorregir.length === 0
    ? `El catalogo ya estaba marcado: ${enSegundos} ejercicios en segundos.`
    : `\n${porCorregir.length} corregidos. Quedan ${enSegundos} ejercicios en segundos.`
);

// Las rutinas armadas antes de este cambio guardan repeticiones donde ahora
// van segundos: sin esto una plancha aparece como "4 x 10 s".
const lineas = await prisma.routineExercise.findMany({
  where: { exercise: { tipoMedida: "segundos" }, targetReps: { lt: UMBRAL_REPS } },
  include: {
    exercise: { select: { name: true } },
    routine: { select: { user: { select: { goal: true } } } },
  },
});

console.log(`\n=== rutinas ya existentes: ${lineas.length} lineas por reescribir ===`);

for (const linea of lineas) {
  const segundos = segundosDe(linea.routine.user.goal);

  await prisma.routineExercise.update({
    where: { id: linea.id },
    data: { targetSets: SERIES_ISOMETRICAS, targetReps: segundos },
  });

  console.log(
    `  ${linea.targetSets} x ${linea.targetReps} -> ${SERIES_ISOMETRICAS} x ${segundos} s  ${linea.exercise.name}`
  );
}
