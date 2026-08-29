"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { cambiarRecordatorios } from "./acciones";

export default function InterruptorRecordatorios({ activos }: { activos: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  function alternar(valor: boolean) {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await cambiarRecordatorios(valor);
      if (resultado.ok) router.refresh();
      else setError(resultado.error);
    });
  }

  return (
    <Stack spacing={1}>
      <Typography variant="h2">Recordatorios</Typography>

      {error && <Alert severity="error">{error}</Alert>}

      <FormControlLabel
        control={
          <Switch
            checked={activos}
            disabled={pendiente}
            onChange={(e) => alternar(e.target.checked)}
          />
        }
        label={
          <Typography variant="body2">
            Avisarme por correo los dias que me toca entrenar
          </Typography>
        }
        sx={{ ml: 0 }}
      />

      <Typography variant="caption" color="text.secondary">
        Un correo por dia como maximo, solo cuando te toca entrenar y no
        registraste la sesion, o cuando llevas un mes sin sacarte fotos.
      </Typography>
    </Stack>
  );
}
