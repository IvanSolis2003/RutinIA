import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { NIVELES, OBJETIVOS } from "@/lib/opciones";
import BotonEnlace from "../boton-enlace";
import BotonSalir from "../boton-salir";
import ZonaReinicio from "./zona-reinicio";
import ZonaEliminar from "./zona-eliminar";
import EjerciciosDescartados from "./ejercicios-descartados";
import InterruptorRecordatorios from "./interruptor-recordatorios";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mi perfil — RutinIA",
};

function etiquetaDe(lista: readonly { valor: string; etiqueta: string }[], valor: string) {
  return lista.find((x) => x.valor === valor)?.etiqueta ?? valor;
}

type Dato = { rotulo: string; valor: string };

export default async function PerfilPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    redirect("/entrar");
  }

  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      equipment: { include: { equipment: true } },
      _count: { select: { photos: true, sessions: true, conversations: true, routines: true } },
    },
  });

  if (!usuario) {
    redirect("/entrar");
  }

  const rutinaActiva = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { exercises: true } } },
  });

  const registros = await prisma.exerciseLog.count({ where: { session: { userId } } });

  const descartados = (
    await prisma.ejercicioExcluido.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { exercise: { select: { id: true, name: true, muscleGroup: true } } },
    })
  ).map((e) => ({
    id: e.exercise.id,
    nombre: e.exercise.name,
    grupo: e.exercise.muscleGroup,
  }));

  const datos: Dato[] = [
    { rotulo: "Correo", valor: usuario.email },
    { rotulo: "Nombre", valor: usuario.name ?? "sin completar" },
    { rotulo: "Edad", valor: usuario.age !== null ? `${usuario.age} años` : "sin completar" },
    { rotulo: "Altura", valor: usuario.heightCm !== null ? `${usuario.heightCm} cm` : "sin completar" },
    { rotulo: "Peso", valor: usuario.weightKg !== null ? `${usuario.weightKg} kg` : "sin completar" },
    { rotulo: "Nivel", valor: etiquetaDe(NIVELES, usuario.level) },
    { rotulo: "Objetivo", valor: etiquetaDe(OBJETIVOS, usuario.goal) },
  ];

  const resumen: Dato[] = [
    {
      rotulo: "Rutina activa",
      valor: rutinaActiva
        ? `${rutinaActiva._count.exercises} ejercicios, semana del ${rutinaActiva.weekStart.toLocaleDateString("es-CL")}`
        : "ninguna",
    },
    { rotulo: "Rutinas generadas", valor: String(usuario._count.routines) },
    { rotulo: "Sesiones registradas", valor: String(usuario._count.sessions) },
    { rotulo: "Series anotadas", valor: String(registros) },
    { rotulo: "Fotos de progreso", valor: String(usuario._count.photos) },
    { rotulo: "Mensajes al asistente", valor: String(usuario._count.conversations) },
  ];

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1">
            Mi perfil
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tus datos, tu equipamiento y las opciones para empezar de nuevo.
          </Typography>
        </Stack>

        <Card>
          <CardContent>
            <Typography variant="h2" gutterBottom>
              Datos personales
            </Typography>
            <Stack spacing={1} sx={{ "& > :not(:last-child)": { borderBottom: "1px solid", borderColor: "divider", pb: 1 } }}>
              {datos.map((dato) => (
                <Stack
                  key={dato.rotulo}
                  direction="row"
                  spacing={2}
                  sx={{ justifyContent: "space-between", alignItems: "baseline", py: 0.5 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {dato.rotulo}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, textAlign: "right" }}>
                    {dato.valor}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h2" gutterBottom>
              Equipamiento
            </Typography>
            <Stack spacing={1.5}>
              {usuario.equipment.length > 0 ? (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {usuario.equipment.map((e) => (
                    <Chip key={e.equipmentId} label={e.equipment.name} size="small" color="primary" />
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Todavia no elegiste equipamiento.
                </Typography>
              )}
              <BotonEnlace href="/perfil/equipamiento" variant="outlined" fullWidth>
                Cambiar mi equipamiento
              </BotonEnlace>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h2" gutterBottom>
              Tu actividad
            </Typography>
            <Stack spacing={1} sx={{ "& > :not(:last-child)": { borderBottom: "1px solid", borderColor: "divider", pb: 1 } }}>
              {resumen.map((dato) => (
                <Stack
                  key={dato.rotulo}
                  direction="row"
                  spacing={2}
                  sx={{ justifyContent: "space-between", alignItems: "baseline", py: 0.5 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {dato.rotulo}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, textAlign: "right" }}>
                    {dato.valor}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>

        <Stack spacing={1.5}>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Editar mis datos personales
          </BotonEnlace>
        </Stack>

        <Divider />

        <InterruptorRecordatorios activos={usuario.recordatorios} />

        <Divider />

        <EjerciciosDescartados ejercicios={descartados} />

        <Divider />

        <ZonaReinicio />

        <Divider />

        <ZonaEliminar email={usuario.email} />

        <Divider />

        <BotonSalir />
      </Stack>
    </Container>
  );
}
