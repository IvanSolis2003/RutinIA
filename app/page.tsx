import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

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
              Etapa 0 completada
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Proyecto inicializado con Next.js, TypeScript, Prisma, MUI,
              Cloudinary y soporte PWA.
            </Typography>
          </CardContent>
        </Card>

        <Button variant="contained" fullWidth disabled>
          Comenzar onboarding
        </Button>
      </Stack>
    </Container>
  );
}
