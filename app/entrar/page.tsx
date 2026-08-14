import Image from "next/image";
import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { obtenerUsuarioId } from "@/lib/sesion";
import MarcaIasmtech from "../marca-iasmtech";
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
        <Stack spacing={1.5} sx={{ alignItems: "center", textAlign: "center" }}>
          <Box sx={{ width: 72, height: 72 }}>
            <Image
              src="/logo-icon.png"
              alt=""
              width={128}
              height={128}
              priority
              style={{ width: "100%", height: "auto" }}
            />
          </Box>
          <Typography variant="h1" color="primary">
            RutinIA
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Entra con tu cuenta para ver tu rutina.
          </Typography>
        </Stack>

        <FormularioEntrar />

        <MarcaIasmtech />
      </Stack>
    </Container>
  );
}
