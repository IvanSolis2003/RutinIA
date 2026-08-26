import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { tokenVigente } from "@/lib/cuentas";
import BotonEnlace from "../boton-enlace";
import EstadoVacio from "../estado-vacio";
import MarcaIasmtech from "../marca-iasmtech";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Confirmar correo — RutinIA",
};

type Desenlace = "ok" | "ya-estaba" | "vencido" | "invalido";

async function verificar(token: string | undefined): Promise<Desenlace> {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return "invalido";

  const cuenta = await prisma.user.findUnique({
    where: { tokenVerificacion: token },
    select: { id: true, emailVerificado: true, tokenExpira: true },
  });

  if (!cuenta) return "invalido";
  if (cuenta.emailVerificado) return "ya-estaba";
  if (!tokenVigente(cuenta.tokenExpira)) return "vencido";

  await prisma.user.update({
    where: { id: cuenta.id },
    data: { emailVerificado: new Date(), tokenVerificacion: null, tokenExpira: null },
  });

  return "ok";
}

const TEXTOS: Record<Desenlace, { titulo: string; texto: string }> = {
  ok: {
    titulo: "Correo confirmado",
    texto:
      "Gracias. Ahora falta que un administrador habilite tu cuenta. Te avisamos por correo cuando este lista.",
  },
  "ya-estaba": {
    titulo: "Este correo ya estaba confirmado",
    texto:
      "No hace falta hacer nada mas. Si todavia no puedes entrar, es porque falta que un administrador habilite tu cuenta.",
  },
  vencido: {
    titulo: "El enlace vencio",
    texto:
      "Los enlaces duran 24 horas. Vuelve a la pantalla de entrada y pide uno nuevo con tu correo.",
  },
  invalido: {
    titulo: "Este enlace no sirve",
    texto:
      "Puede estar incompleto o ya haberse usado. Revisa que hayas copiado la direccion entera desde el correo.",
  },
};

export default async function VerificarPage({ searchParams }: PageProps<"/verificar">) {
  const { token } = await searchParams;
  const desenlace = await verificar(typeof token === "string" ? token : undefined);
  const { titulo, texto } = TEXTOS[desenlace];

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={3}>
        <Typography variant="h1">RutinIA</Typography>

        <EstadoVacio icono={desenlace === "ok" ? "rutina" : "foto"} titulo={titulo} texto={texto} />

        <BotonEnlace href="/entrar" variant="contained" fullWidth>
          Ir a entrar
        </BotonEnlace>

        <MarcaIasmtech />
      </Stack>
    </Container>
  );
}
