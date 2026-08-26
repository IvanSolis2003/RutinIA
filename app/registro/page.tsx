import Image from "next/image";
import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { obtenerUsuarioId } from "@/lib/sesion";
import MarcaIasmtech from "../marca-iasmtech";
import FormularioRegistro from "./formulario";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Crear cuenta — RutinIA",
};

export default async function RegistroPage() {
  const userId = await obtenerUsuarioId();

  if (userId) {
    redirect("/rutina");
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Stack spacing={1.5} sx={{ alignItems: "center", textAlign: "center" }}>
          <Box sx={{ width: 64, height: 64 }}>
            <Image
              src="/logo-icon.png"
              alt=""
              width={128}
              height={128}
              priority
              style={{ width: "100%", height: "auto" }}
            />
          </Box>
          <Typography variant="h1">Crear cuenta</Typography>
          <Typography variant="body2" color="text.secondary">
            Te enviamos un correo para confirmar tu direccion.
          </Typography>
        </Stack>

        <FormularioRegistro />

        <MarcaIasmtech />
      </Stack>
    </Container>
  );
}
