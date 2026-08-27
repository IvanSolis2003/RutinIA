"use client";

import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { DIAS_SEMANA } from "@/lib/opciones";
import { MAXIMO_DIAS, MINIMO_DIAS } from "@/lib/motor-rutinas";

export default function SelectorDias({
  dias,
  onCambiar,
}: {
  dias: number[];
  onCambiar: (dias: number[]) => void;
}) {
  const alTope = dias.length >= MAXIMO_DIAS;

  function alternar(valor: number) {
    if (dias.includes(valor)) {
      onCambiar(dias.filter((d) => d !== valor));
    } else if (!alTope) {
      onCambiar([...dias, valor].sort((a, b) => a - b));
    }
  }

  const aviso =
    dias.length < MINIMO_DIAS
      ? `Elige al menos ${MINIMO_DIAS} dias`
      : alTope
        ? `Llegaste al maximo de ${MAXIMO_DIAS} dias`
        : `${dias.length} dias por semana`;

  return (
    <Stack spacing={1}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        ¿Que dias puedes entrenar?
      </Typography>

      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
        {DIAS_SEMANA.map((dia) => {
          const elegido = dias.includes(dia.valor);

          return (
            <Chip
              key={dia.valor}
              label={dia.corto}
              onClick={() => alternar(dia.valor)}
              color={elegido ? "primary" : "default"}
              variant={elegido ? "filled" : "outlined"}
              disabled={!elegido && alTope}
              aria-pressed={elegido}
              sx={{ minWidth: 56 }}
            />
          );
        })}
      </Stack>

      <Typography
        variant="caption"
        color={dias.length < MINIMO_DIAS ? "error" : "text.secondary"}
      >
        {aviso}
      </Typography>
    </Stack>
  );
}
