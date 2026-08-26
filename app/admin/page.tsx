import { notFound, redirect } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { estadoDe } from "@/lib/cuentas";
import ListaCuentas, { type Cuenta } from "./lista-cuentas";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cuentas — RutinIA",
};

export default async function AdminPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  const yo = await prisma.user.findUnique({
    where: { id: userId },
    select: { esAdmin: true },
  });

  // Para quien no es admin, esta pantalla simplemente no existe.
  if (!yo?.esAdmin) {
    notFound();
  }

  const usuarios = await prisma.user.findMany({
    orderBy: [{ aprobado: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      email: true,
      name: true,
      emailVerificado: true,
      aprobado: true,
      esAdmin: true,
      createdAt: true,
    },
  });

  const cuentas: Cuenta[] = usuarios.map((u) => ({
    id: u.id,
    email: u.email,
    nombre: u.name,
    estado: estadoDe(u),
    esAdmin: u.esAdmin,
    desde: u.createdAt.toLocaleDateString("es-CL"),
  }));

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1">Cuentas</Typography>
          <Typography variant="body2" color="text.secondary">
            {cuentas.length} {cuentas.length === 1 ? "cuenta registrada" : "cuentas registradas"}.
            Una cuenta necesita confirmar su correo y que la habilites para poder entrar.
          </Typography>
        </Stack>

        <ListaCuentas cuentas={cuentas} />
      </Stack>
    </Container>
  );
}
