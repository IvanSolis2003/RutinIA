import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import BotonEnlace from "../../boton-enlace";
import Comparador, { type FotoComparable } from "./comparador";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Comparar fotos — RutinIA",
};

export default async function CompararPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Comparar
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Completa el onboarding para empezar a registrar tus fotos.
          </Typography>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Ir al onboarding
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const fotos = await prisma.progressPhoto.findMany({
    where: { userId },
    orderBy: { takenAt: "desc" },
  });

  if (fotos.length < 2) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Comparar
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Necesitas al menos dos fotos para comparar. Sacate una nueva y vuelve
            en unas semanas.
          </Typography>
          <BotonEnlace href="/progreso" variant="contained" fullWidth>
            Volver a mi progreso
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const comparables: FotoComparable[] = fotos.map((foto) => ({
    id: foto.id,
    url: foto.url,
    tipo: foto.type,
    fecha: foto.takenAt.toLocaleDateString("es-CL"),
    pesoKg: foto.weightKg,
  }));

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1" color="primary">
            Comparar
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Elige dos fotos del mismo angulo y miralas lado a lado o superpuestas.
          </Typography>
        </Stack>

        <Comparador fotos={comparables} />

        <BotonEnlace href="/progreso" variant="outlined" fullWidth>
          Volver a mi progreso
        </BotonEnlace>
      </Stack>
    </Container>
  );
}
