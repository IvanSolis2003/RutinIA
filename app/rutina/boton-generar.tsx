"use client";

import { useState, useTransition } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { generarRutina } from "./acciones";

type Props = { etiqueta: string };

export default function BotonGenerar({ etiqueta }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  function generar() {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await generarRutina();
      if (!resultado.ok) setError(resultado.error);
    });
  }

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}
      <Button variant="contained" onClick={generar} disabled={pendiente} fullWidth>
        {pendiente ? "Armando tu rutina..." : etiqueta}
      </Button>
    </Stack>
  );
}
