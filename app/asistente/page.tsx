import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { LIMITE_DIARIO } from "@/lib/gemini";
import BotonEnlace from "../boton-enlace";
import Chat, { type Mensaje } from "./chat";
import { contarUsadosHoy } from "./acciones";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Asistente — RutinIA",
};

const TURNOS_VISIBLES = 20;

export default async function AsistentePage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Asistente
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Completa el onboarding para que el asistente conozca tu nivel, tu
            objetivo y tu rutina.
          </Typography>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Ir al onboarding
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const previos = await prisma.assistantConversation.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: TURNOS_VISIBLES,
  });

  const historial: Mensaje[] = previos
    .reverse()
    .map((turno) => ({ id: turno.id, rol: turno.role, texto: turno.content }));

  const usados = await contarUsadosHoy(userId);

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1" color="primary">
            Asistente
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Conoce tu perfil y tu rutina activa. Preguntale lo que quieras sobre
            tu entrenamiento.
          </Typography>
        </Stack>

        <Chat historial={historial} restantesIniciales={Math.max(0, LIMITE_DIARIO - usados)} />

        <BotonEnlace href="/rutina" variant="outlined" fullWidth>
          Volver a mi rutina
        </BotonEnlace>
      </Stack>
    </Container>
  );
}
