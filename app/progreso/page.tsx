import Image from "next/image";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import { TIPOS_FOTO } from "@/lib/opciones";
import { DIAS_ENTRE_FOTOS, claveDeDia, diasDesde, tocaSacarseFoto } from "@/lib/fotos";
import BotonEnlace from "../boton-enlace";
import SubirFoto from "../subir-foto";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tu progreso — RutinIA",
};

export default async function ProgresoPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Tu progreso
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

  const ultima = fotos[0]?.takenAt ?? null;
  const toca = tocaSacarseFoto(ultima);

  const porFecha = new Map<string, typeof fotos>();

  for (const foto of fotos) {
    const clave = claveDeDia(foto.takenAt);
    const actual = porFecha.get(clave) ?? [];
    actual.push(foto);
    porFecha.set(clave, actual);
  }

  const fechas = [...porFecha.keys()].sort().reverse();

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1" color="primary">
            Tu progreso
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {fotos.length === 0
              ? "Todavia no tienes fotos."
              : `${fotos.length} ${fotos.length === 1 ? "foto" : "fotos"} en ${fechas.length} ${
                  fechas.length === 1 ? "sesion" : "sesiones"
                }`}
          </Typography>
        </Stack>

        {toca && (
          <Alert severity="info">
            {ultima
              ? `Pasaron ${diasDesde(ultima)} dias desde tu ultima foto. Sacate una nueva para comparar.`
              : "Sacate tu primera foto de frente y de perfil para tener con que comparar mas adelante."}
          </Alert>
        )}

        {fechas.length >= 2 && (
          <BotonEnlace href="/progreso/comparar" variant="contained" fullWidth>
            Comparar dos fotos
          </BotonEnlace>
        )}

        <Stack spacing={2}>
          <Typography variant="h2">Sacar foto</Typography>
          {TIPOS_FOTO.map((tipo) => (
            <SubirFoto
              key={tipo.valor}
              tipo={tipo.valor}
              etiqueta={tipo.etiqueta}
              mostrarGuia={fotos.length === 0}
            />
          ))}
        </Stack>

        {fechas.length > 0 && (
          <Stack spacing={2}>
            <Typography variant="h2">Historial</Typography>
            {fechas.map((fecha) => {
              const delDia = porFecha.get(fecha)!;
              const peso = delDia.find((f) => f.weightKg !== null)?.weightKg ?? null;

              return (
                <Card key={fecha}>
                  <CardContent>
                    <Stack spacing={1.5}>
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ justifyContent: "space-between", alignItems: "center" }}
                      >
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {delDia[0].takenAt.toLocaleDateString("es-CL")}
                        </Typography>
                        {peso !== null && <Chip label={`${peso} kg`} size="small" />}
                      </Stack>
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
                          gap: 1.5,
                        }}
                      >
                        {delDia.map((foto) => (
                          <Stack key={foto.id} spacing={0.5}>
                            <Box
                              sx={{
                                position: "relative",
                                width: "100%",
                                aspectRatio: "3 / 4",
                                borderRadius: 2,
                                overflow: "hidden",
                                bgcolor: "background.default",
                              }}
                            >
                              <Image
                                src={foto.url}
                                alt={`Foto de ${foto.type}`}
                                fill
                                sizes="(max-width: 600px) 50vw, 200px"
                                style={{ objectFit: "cover" }}
                              />
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                              {foto.type}
                            </Typography>
                          </Stack>
                        ))}
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              );
            })}
          </Stack>
        )}

        <Typography variant="caption" color="text.secondary">
          Te recordamos sacarte fotos cada {DIAS_ENTRE_FOTOS} dias.
        </Typography>
      </Stack>
    </Container>
  );
}
