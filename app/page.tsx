import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import BotonEnlace from "./boton-enlace";

export default function Home() {
  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Box>
          <Typography variant="h1" color="primary" gutterBottom>
            RutinIA
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Rutinas de entrenamiento personalizadas segun tus objetivos y el
            equipamiento que tengas a mano.
          </Typography>
        </Box>

        <Card>
          <CardContent>
            <Typography variant="h2" gutterBottom>
              Armamos tu rutina
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Contanos tu nivel, tu objetivo y con que equipamiento cuentas.
              Nosotros elegimos los ejercicios que te sirven.
            </Typography>
          </CardContent>
        </Card>

        <Stack spacing={1.5}>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Comenzar
          </BotonEnlace>
          <BotonEnlace href="/rutina" variant="outlined" fullWidth>
            Ver mi rutina
          </BotonEnlace>
          <BotonEnlace href="/progreso" variant="outlined" fullWidth>
            Mi progreso
          </BotonEnlace>
          <BotonEnlace href="/asistente" variant="outlined" fullWidth>
            Asistente
          </BotonEnlace>
        </Stack>
      </Stack>
    </Container>
  );
}
