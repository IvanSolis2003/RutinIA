import { redirect } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { obtenerUsuarioId } from "@/lib/sesion";
import FormularioEntrar from "./formulario";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Entrar — RutinIA",
};

export default async function EntrarPage() {
  const userId = await obtenerUsuarioId();

  if (userId) {
    redirect("/rutina");
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Stack spacing={1}>
          <Typography variant="h1" color="primary">
            RutinIA
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Entra con tu cuenta para ver tu rutina.
          </Typography>
        </Stack>
        <FormularioEntrar />
      </Stack>
    </Container>
  );
}
