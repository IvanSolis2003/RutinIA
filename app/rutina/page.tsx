import { redirect } from "next/navigation";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { detectarEstancamiento, type RegistroHistorico } from "@/lib/progresion";
import { tieneEquipamiento } from "@/lib/perfil";
import BotonEnlace from "../boton-enlace";
import MiniaturaEjercicio from "../miniatura-ejercicio";
import BotonGenerar from "./boton-generar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tu rutina — RutinIA",
};

const NOMBRE_DIA: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miercoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sabado",
  7: "Domingo",
};

export default async function RutinaPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  if (!(await tieneEquipamiento(userId))) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Tu rutina
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Antes de armarla necesitamos saber tu nivel, tu objetivo y con que
            equipamiento cuentas. Son tres pasos rapidos.
          </Typography>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Completar mi perfil
          </BotonEnlace>
          <BotonEnlace href="/perfil/equipamiento" variant="outlined" fullWidth>
            Solo elegir mi equipamiento
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const rutina = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: {
      exercises: {
        orderBy: [{ dayOfWeek: "asc" }],
        include: { exercise: { select: { name: true, muscleGroup: true, imageUrl: true } } },
      },
    },
  });

  if (!rutina || rutina.exercises.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Tu rutina
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Todavia no armamos tu rutina de la semana.
          </Typography>
          <BotonGenerar etiqueta="Generar mi rutina" />
          <BotonEnlace href="/perfil/equipamiento" variant="outlined" fullWidth>
            Cambiar mi equipamiento
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const logs = await prisma.exerciseLog.findMany({
    where: {
      exerciseId: { in: rutina.exercises.map((e) => e.exerciseId) },
      session: { userId },
    },
    select: {
      exerciseId: true,
      setsDone: true,
      repsDone: true,
      kgUsed: true,
    },
    orderBy: { session: { date: "desc" } },
  });

  const historialPorEjercicio = new Map<string, RegistroHistorico[]>();

  for (const log of logs) {
    const actual = historialPorEjercicio.get(log.exerciseId) ?? [];
    actual.push({ setsDone: log.setsDone, repsDone: log.repsDone, kgUsed: log.kgUsed });
    historialPorEjercicio.set(log.exerciseId, actual);
  }

  const sesionesHechas = await prisma.workoutSession.count({
    where: { userId, routineId: rutina.id, completed: true },
  });

  const porDia = new Map<number, typeof rutina.exercises>();

  for (const ejercicio of rutina.exercises) {
    const actual = porDia.get(ejercicio.dayOfWeek) ?? [];
    actual.push(ejercicio);
    porDia.set(ejercicio.dayOfWeek, actual);
  }

  const dias = [...porDia.keys()].sort((a, b) => a - b);

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1" color="primary">
            Tu rutina
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Semana del {rutina.weekStart.toLocaleDateString("es-CL")} ·{" "}
            {dias.length} dias de entrenamiento · {sesionesHechas}{" "}
            {sesionesHechas === 1 ? "sesion registrada" : "sesiones registradas"}
          </Typography>
        </Stack>

        {dias.map((dia) => (
          <Card key={dia}>
            <CardContent>
              <Typography variant="h2" gutterBottom>
                {NOMBRE_DIA[dia]}
              </Typography>
              <Stack divider={<Divider flexItem />} spacing={1.5}>
                {porDia.get(dia)!.map((ejercicio) => {
                  const estancado = detectarEstancamiento(
                    historialPorEjercicio.get(ejercicio.exerciseId) ?? []
                  );

                  return (
                    <Stack
                      key={ejercicio.id}
                      direction="row"
                      spacing={2}
                      sx={{ justifyContent: "space-between", alignItems: "center" }}
                    >
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                        <MiniaturaEjercicio
                          url={ejercicio.exercise.imageUrl}
                          nombre={ejercicio.exercise.name}
                          grupo={ejercicio.exercise.muscleGroup}
                        />
                        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                          <Typography variant="body1">
                            {ejercicio.exercise.name}
                          </Typography>
                          <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5 }}>
                            <Chip
                              label={ejercicio.exercise.muscleGroup}
                              size="small"
                              variant="outlined"
                            />
                            {estancado && (
                              <Chip label="Estancado" size="small" color="warning" />
                            )}
                          </Stack>
                        </Stack>
                      </Stack>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ whiteSpace: "nowrap" }}
                      >
                        {ejercicio.targetSets} x {ejercicio.targetReps}
                        {ejercicio.targetKg !== null ? ` · ${ejercicio.targetKg} kg` : ""}
                      </Typography>
                    </Stack>
                  );
                })}
              </Stack>
              <BotonEnlace
                href={`/rutina/${dia}`}
                variant="contained"
                fullWidth
                sx={{ mt: 2.5 }}
              >
                Entrenar
              </BotonEnlace>
            </CardContent>
          </Card>
        ))}

        <BotonEnlace href="/rutina/imprimir" variant="outlined" fullWidth>
          Exportar a PDF
        </BotonEnlace>

        <BotonEnlace href="/perfil/equipamiento" variant="outlined" fullWidth>
          Cambiar mi equipamiento
        </BotonEnlace>

        <BotonEnlace href="/perfil" variant="outlined" fullWidth>
          Mi perfil
        </BotonEnlace>

        <BotonGenerar etiqueta="Volver a generar" />
      </Stack>
    </Container>
  );
}
