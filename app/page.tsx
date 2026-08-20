import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { tieneEquipamiento } from "@/lib/perfil";
import {
  calcularRacha,
  diaDeLaSemana,
  diasHasta,
  minutosEstimados,
  proximoDia,
  sesionesDeLaSemana,
} from "@/lib/resumen";
import BotonEnlace from "./boton-enlace";
import MiniaturaEjercicio from "./miniatura-ejercicio";
import MarcaIasmtech from "./marca-iasmtech";
import { VERDE_LOGRO } from "@/lib/colores";

export const dynamic = "force-dynamic";

const NOMBRE_DIA: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miercoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sabado",
  7: "Domingo",
};

function Metrica({ rotulo, valor, sufijo, acento }: { rotulo: string; valor: string; sufijo?: string; acento?: string }) {
  return (
    <Card sx={{ flex: 1 }}>
      <CardContent sx={{ py: 1.75, "&:last-child": { pb: 1.75 } }}>
        <Typography variant="caption" color="text.secondary">
          {rotulo}
        </Typography>
        <Typography variant="h2" sx={{ fontSize: "1.5rem", lineHeight: 1.2, mt: 0.25, color: acento }}>
          {valor}
          {sufijo && (
            <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
              {sufijo}
            </Typography>
          )}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default async function Home() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, level: true, goal: true },
  });

  if (!usuario) {
    redirect("/entrar");
  }

  const ahora = new Date();
  const hoy = diaDeLaSemana(ahora);
  const listo = await tieneEquipamiento(userId);

  if (!listo) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1">
            RutinIA
          </Typography>
          <Card>
            <CardContent>
              <Typography variant="h2" gutterBottom>
                Falta completar tu perfil
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Contanos tu nivel, tu objetivo y con que equipamiento cuentas.
                Sin eso no podemos armar tu rutina.
              </Typography>
            </CardContent>
          </Card>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Completar mi perfil
          </BotonEnlace>
          <MarcaIasmtech />
        </Stack>
      </Container>
    );
  }

  const rutina = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: {
      exercises: {
        orderBy: { dayOfWeek: "asc" },
        include: { exercise: { select: { name: true, muscleGroup: true, imageUrl: true } } },
      },
    },
  });

  if (!rutina || rutina.exercises.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1">
            RutinIA
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Todavia no armamos tu rutina de la semana.
          </Typography>
          <BotonEnlace href="/rutina" variant="contained" fullWidth>
            Generar mi rutina
          </BotonEnlace>
          <MarcaIasmtech />
        </Stack>
      </Container>
    );
  }

  const sesiones = await prisma.workoutSession.findMany({
    where: { userId, completed: true },
    select: { date: true },
    orderBy: { date: "desc" },
  });
  const fechas = sesiones.map((s) => s.date);

  const dias = [...new Set(rutina.exercises.map((e) => e.dayOfWeek))].sort((a, b) => a - b);
  const esHoy = dias.includes(hoy);
  const diaMostrado = esHoy ? hoy : proximoDia(dias, hoy)!;
  const faltan = esHoy ? 0 : diasHasta(hoy, diaMostrado);

  const delDia = rutina.exercises.filter((e) => e.dayOfWeek === diaMostrado);
  const grupos = [...new Set(delDia.map((e) => e.exercise.muscleGroup))];
  const minutos = minutosEstimados(delDia.map((e) => e.targetSets));

  const hechasEstaSemana = sesionesDeLaSemana(fechas, ahora);
  const racha = calcularRacha(fechas, ahora);

  const yaEntreneHoy = fechas.some((f) => f.toDateString() === ahora.toDateString());

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={2.5}>
        <Stack spacing={0.5}>
          <Typography variant="caption" color="text.secondary">
            {ahora.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" })}
          </Typography>
          <Typography variant="h1">
            {yaEntreneHoy
              ? "Listo por hoy"
              : esHoy
                ? `Hoy toca ${grupos.join(" y ")}`
                : `Descansa. Vuelves el ${NOMBRE_DIA[diaMostrado].toLowerCase()}`}
          </Typography>
          {usuario.name && (
            <Typography variant="body2" color="text.secondary">
              {usuario.name} · {usuario.level} · {usuario.goal.replace("_", " ")}
            </Typography>
          )}
        </Stack>

        <Card sx={esHoy && !yaEntreneHoy ? { borderColor: "primary.main", bgcolor: "action.hover" } : undefined}>
          <CardContent>
            <Stack spacing={1.75}>
              <Stack direction="row" spacing={1} sx={{ justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {NOMBRE_DIA[diaMostrado]}
                </Typography>
                <Chip
                  size="small"
                  color={esHoy ? "primary" : "default"}
                  variant={esHoy ? "filled" : "outlined"}
                  label={esHoy ? "hoy" : faltan === 1 ? "manana" : `en ${faltan} dias`}
                />
              </Stack>

              <Typography variant="body2" color="text.secondary">
                {delDia.length} ejercicios · ~{minutos} min · {grupos.join(", ")}
              </Typography>

              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {delDia.slice(0, 5).map((ejercicio) => (
                  <MiniaturaEjercicio
                    key={ejercicio.id}
                    url={ejercicio.exercise.imageUrl}
                    nombre={ejercicio.exercise.name}
                    grupo={ejercicio.exercise.muscleGroup}
                    lado={46}
                  />
                ))}
              </Box>

              <BotonEnlace href={`/rutina/${diaMostrado}`} variant="contained" fullWidth>
                {yaEntreneHoy ? "Ver lo que hice" : esHoy ? "Empezar" : "Ver los ejercicios"}
              </BotonEnlace>
            </Stack>
          </CardContent>
        </Card>

        <Stack direction="row" spacing={1.5}>
          <Metrica rotulo="Racha" valor={String(racha)} sufijo="sem" acento={racha > 0 ? VERDE_LOGRO : undefined} />
          <Metrica rotulo="Esta semana" valor={`${hechasEstaSemana}/${dias.length}`} />
        </Stack>

        <MarcaIasmtech />
      </Stack>
    </Container>
  );
}
