import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { tokenVigente } from "@/lib/cuentas";
import BotonEnlace from "../../boton-enlace";
import EstadoVacio from "../../estado-vacio";
import MarcaIasmtech from "../../marca-iasmtech";
import FormularioNueva from "./formulario";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contraseña nueva — RutinIA",
};

async function sirve(token: string | undefined): Promise<boolean> {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return false;

  const cuenta = await prisma.user.findUnique({
    where: { tokenReinicio: token },
    select: { tokenReinicioExpira: true },
  });

  return cuenta !== null && tokenVigente(cuenta.tokenReinicioExpira);
}

export default async function NuevaPasswordPage({
  searchParams,
}: PageProps<"/recuperar/nueva">) {
  const { token } = await searchParams;
  const valor = typeof token === "string" ? token : undefined;
  const utilizable = await sirve(valor);

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Stack spacing={1.5} sx={{ alignItems: "center", textAlign: "center" }}>
          <Typography variant="h1">Contraseña nueva</Typography>
          {utilizable && (
            <Typography variant="body2" color="text.secondary">
              Elige una contraseña. Al guardarla se cierran las sesiones abiertas de tu cuenta.
            </Typography>
          )}
        </Stack>

        {utilizable ? (
          <FormularioNueva token={valor as string} />
        ) : (
          <Stack spacing={3}>
            <EstadoVacio
              icono="foto"
              titulo="Este enlace ya no sirve"
              texto="Los enlaces duran 24 horas y se usan una sola vez. Pide uno nuevo con tu correo."
            />
            <BotonEnlace href="/recuperar" variant="contained" fullWidth>
              Pedir un enlace nuevo
            </BotonEnlace>
          </Stack>
        )}

        <MarcaIasmtech />
      </Stack>
    </Container>
  );
}
