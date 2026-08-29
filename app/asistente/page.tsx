import { redirect } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";

import Chat, { type Mensaje } from "./chat";
import { contarRestantes } from "./acciones";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Asistente — RutinIA",
};

const TURNOS_VISIBLES = 20;

export default async function AsistentePage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  const previos = await prisma.assistantConversation.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: TURNOS_VISIBLES,
  });

  const historial: Mensaje[] = previos
    .reverse()
    .map((turno) => ({ id: turno.id, rol: turno.role, texto: turno.content }));

  const cuota = await contarRestantes(userId);

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1">
            Asistente
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Conoce tu perfil y tu rutina activa. Preguntale lo que quieras sobre
            tu entrenamiento.
          </Typography>
        </Stack>

        <Chat
          historial={historial}
          restantesIniciales={cuota.restantes}
          limitadoPorLaBolsa={cuota.limitadoPorLaBolsa}
        />

      </Stack>
    </Container>
  );
}
