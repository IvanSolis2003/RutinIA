import { redirect } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import FormularioOnboarding from "./formulario";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Empezar — RutinIA",
};

export default async function OnboardingPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  const yo = await prisma.user.findUnique({
    where: { id: userId },
    select: { diasEntrenamiento: true, minutosPorSesion: true },
  });

  const equipamiento = await prisma.equipment.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={4}>
        <Stack spacing={1}>
          <Typography variant="h1">
            Empecemos
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Tres pasos rapidos para armar tu rutina a medida.
          </Typography>
        </Stack>
        <FormularioOnboarding
          equipamiento={equipamiento}
          diasGuardados={yo?.diasEntrenamiento ?? []}
          minutosGuardados={yo?.minutosPorSesion ?? null}
        />
      </Stack>
    </Container>
  );
}
