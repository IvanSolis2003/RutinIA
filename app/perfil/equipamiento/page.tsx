import { redirect } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import EditorEquipamiento from "./editor";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mi equipamiento — RutinIA",
};

export default async function EquipamientoPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  const [catalogo, mios] = await Promise.all([
    prisma.equipment.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.userEquipment.findMany({ where: { userId }, select: { equipmentId: true } }),
  ]);

  const seleccionInicial = mios.map((m) => m.equipmentId);

  const rutina = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: {
      exercises: {
        include: { exercise: { select: { equipment: { select: { equipmentId: true } } } } },
      },
    },
  });

  const propios = new Set(seleccionInicial);
  const ejerciciosHuerfanos = (rutina?.exercises ?? []).filter((re) => {
    const requeridos = re.exercise.equipment.map((e) => e.equipmentId);
    if (requeridos.length === 0) return false;
    return !requeridos.some((id) => propios.has(id));
  }).length;

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1" color="primary">
            Mi equipamiento
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Actualizalo cuando consigas algo nuevo o dejes de tener acceso a
            algo.
          </Typography>
        </Stack>

        <EditorEquipamiento
          catalogo={catalogo}
          seleccionInicial={seleccionInicial}
          tieneRutina={Boolean(rutina)}
          ejerciciosHuerfanos={ejerciciosHuerfanos}
        />
      </Stack>
    </Container>
  );
}
