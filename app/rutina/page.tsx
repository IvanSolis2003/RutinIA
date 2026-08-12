import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import BotonEnlace from "../boton-enlace";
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
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Tu rutina
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Todavia no tenemos tus datos. Completa el onboarding y armamos tu
            rutina.
          </Typography>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Ir al onboarding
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
        include: { exercise: { select: { name: true, muscleGroup: true } } },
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
        </Stack>
      </Container>
    );
  }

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
            {dias.length} dias de entrenamiento
          </Typography>
        </Stack>

        {dias.map((dia) => (
          <Card key={dia}>
            <CardContent>
              <Typography variant="h2" gutterBottom>
                {NOMBRE_DIA[dia]}
              </Typography>
              <Stack divider={<Divider flexItem />} spacing={1.5}>
                {porDia.get(dia)!.map((ejercicio) => (
                  <Stack
                    key={ejercicio.id}
                    direction="row"
                    spacing={2}
                    sx={{ justifyContent: "space-between", alignItems: "center" }}
                  >
                    <Stack spacing={0.5}>
                      <Typography variant="body1">
                        {ejercicio.exercise.name}
                      </Typography>
                      <Chip
                        label={ejercicio.exercise.muscleGroup}
                        size="small"
                        variant="outlined"
                        sx={{ alignSelf: "flex-start" }}
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                      {ejercicio.targetSets} x {ejercicio.targetReps}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        ))}

        <BotonGenerar etiqueta="Volver a generar" />
      </Stack>
    </Container>
  );
}
