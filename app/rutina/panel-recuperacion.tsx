import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  estaFresco,
  rotularRecuperacion,
  type Recuperacion,
} from "@/lib/recuperacion";

export default function PanelRecuperacion({ recuperacion }: { recuperacion: Recuperacion[] }) {
  const conHistorial = recuperacion.filter((r) => r.dias !== null);

  if (conHistorial.length === 0) return null;

  const cansados = recuperacion.filter((r) => !estaFresco(r));

  return (
    <Card>
      <CardContent>
        <Stack spacing={1.75}>
          <Stack spacing={0.25}>
            <Typography variant="h2">Recuperacion</Typography>
            <Typography variant="caption" color="text.secondary">
              {cansados.length === 0
                ? "Todos tus grupos estan descansados."
                : `Descansando: ${cansados.map((c) => c.grupo).join(", ")}. Al volver a generar tu rutina priorizamos lo que este fresco.`}
            </Typography>
          </Stack>

          <Stack spacing={1.25}>
            {recuperacion.map((r) => (
              <Stack key={r.grupo} spacing={0.5}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ justifyContent: "space-between", alignItems: "baseline" }}
                >
                  <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
                    {r.grupo}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {Math.round(r.porcentaje * 100)}% · {rotularRecuperacion(r)}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={r.porcentaje * 100}
                  color={estaFresco(r) ? "success" : "warning"}
                  sx={{ height: 5, borderRadius: 3 }}
                />
              </Stack>
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
