import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { tieneEquipamiento } from "@/lib/perfil";
import BotonEnlace from "./boton-enlace";
import BotonSalir from "./boton-salir";
import MarcaIasmtech from "./marca-iasmtech";

export const dynamic = "force-dynamic";

export default async function Home() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, level: true, goal: true },
  });

  if (!usuario) {
    redirect("/entrar");
  }

  const listo = await tieneEquipamiento(userId);

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Box>
          <Typography variant="h1" color="primary" gutterBottom>
            RutinIA
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Hola{usuario.name ? ` ${usuario.name}` : ""}. {usuario.level} ·{" "}
            {usuario.goal.replace("_", " ")}
          </Typography>
        </Box>

        <Card>
          <CardContent>
            <Typography variant="h2" gutterBottom>
              {listo ? "Tu entrenamiento" : "Falta completar tu perfil"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {listo
                ? "Rutina armada segun tu equipamiento, con progresion automatica y registro de cada sesion."
                : "Contanos tu nivel, tu objetivo y con que equipamiento cuentas. Sin eso no podemos armar tu rutina."}
            </Typography>
          </CardContent>
        </Card>

        <Stack spacing={1.5}>
          {listo ? (
            <>
              <BotonEnlace href="/rutina" variant="contained" fullWidth>
                Mi rutina
              </BotonEnlace>
              <BotonEnlace href="/progreso" variant="outlined" fullWidth>
                Mi progreso
              </BotonEnlace>
              <BotonEnlace href="/asistente" variant="outlined" fullWidth>
                Asistente
              </BotonEnlace>
              <BotonEnlace href="/onboarding" variant="outlined" fullWidth>
                Editar mis datos
              </BotonEnlace>
            </>
          ) : (
            <BotonEnlace href="/onboarding" variant="contained" fullWidth>
              Completar mi perfil
            </BotonEnlace>
          )}
        </Stack>

        <BotonSalir />

        <MarcaIasmtech />
      </Stack>
    </Container>
  );
}
