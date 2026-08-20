import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AZUL_ELECTRICO } from "@/lib/colores";

type Props = {
  icono: "rutina" | "foto" | "grafico";
  titulo: string;
  texto: string;
  children?: React.ReactNode;
};

const trazo = {
  fill: "none",
  stroke: AZUL_ELECTRICO,
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ICONOS: Record<Props["icono"], React.ReactNode> = {
  rutina: (
    <g {...trazo}>
      <path d="M14 20v16M34 20v16M14 28h20" />
      <rect x="4" y="18" width="8" height="20" rx="3" />
      <rect x="36" y="18" width="8" height="20" rx="3" />
    </g>
  ),
  foto: (
    <g {...trazo}>
      <rect x="6" y="14" width="36" height="26" rx="4" />
      <circle cx="24" cy="27" r="7" />
      <path d="M17 14l3-5h8l3 5" />
    </g>
  ),
  grafico: (
    <g {...trazo}>
      <path d="M8 40V10M8 40h32" />
      <path d="M15 32l7-9 6 5 12-14" />
    </g>
  ),
};

export default function EstadoVacio({ icono, titulo, texto, children }: Props) {
  return (
    <Card>
      <CardContent sx={{ py: 4 }}>
        <Stack spacing={1.5} sx={{ alignItems: "center", textAlign: "center" }}>
          <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" opacity={0.55}>
            {ICONOS[icono]}
          </svg>
          <Typography variant="h3">{titulo}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: "38ch" }}>
            {texto}
          </Typography>
          {children}
        </Stack>
      </CardContent>
    </Card>
  );
}
