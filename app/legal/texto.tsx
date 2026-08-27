import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import BotonEnlace from "../boton-enlace";
import MarcaIasmtech from "../marca-iasmtech";

export type Seccion = { titulo: string; parrafos: string[]; puntos?: string[] };

export function PaginaLegal({
  titulo,
  bajada,
  actualizado,
  secciones,
}: {
  titulo: string;
  bajada: string;
  actualizado: string;
  secciones: Seccion[];
}) {
  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h1">{titulo}</Typography>
          <Typography variant="body2" color="text.secondary">
            {bajada}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Ultima actualizacion: {actualizado}
          </Typography>
        </Stack>

        {secciones.map((seccion) => (
          <Stack key={seccion.titulo} spacing={1}>
            <Typography variant="h2">{seccion.titulo}</Typography>
            {seccion.parrafos.map((parrafo) => (
              <Typography key={parrafo} variant="body2" color="text.secondary">
                {parrafo}
              </Typography>
            ))}
            {seccion.puntos && (
              <Stack component="ul" spacing={0.5} sx={{ pl: 2.5, m: 0 }}>
                {seccion.puntos.map((punto) => (
                  <Typography key={punto} component="li" variant="body2" color="text.secondary">
                    {punto}
                  </Typography>
                ))}
              </Stack>
            )}
          </Stack>
        ))}

        <BotonEnlace href="/entrar" variant="outlined" fullWidth>
          Volver
        </BotonEnlace>

        <MarcaIasmtech />
      </Stack>
    </Container>
  );
}
