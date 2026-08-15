"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { generarRutina } from "./acciones";

type Props = { etiqueta: string; mostrarSinEquipo?: boolean };

export default function BotonGenerar({ etiqueta, mostrarSinEquipo = true }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [lista, setLista] = useState(false);
  const [pendiente, iniciarTransicion] = useTransition();
  const [cual, setCual] = useState<"normal" | "sin-equipo" | null>(null);

  function generar(soloPesoCorporal: boolean) {
    setError(null);
    setLista(false);
    setCual(soloPesoCorporal ? "sin-equipo" : "normal");

    iniciarTransicion(async () => {
      const resultado = await generarRutina(soloPesoCorporal);

      if (resultado.ok) {
        setLista(true);
        router.refresh();
      } else {
        setError(resultado.error);
      }

      setCual(null);
    });
  }

  return (
    <Stack spacing={1.5}>
      {error && <Alert severity="error">{error}</Alert>}
      {lista && !pendiente && (
        <Alert severity="success" onClose={() => setLista(false)}>
          Rutina nueva lista. Los ejercicios de arriba ya son los nuevos.
        </Alert>
      )}

      <Button
        variant="contained"
        onClick={() => generar(false)}
        disabled={pendiente}
        fullWidth
      >
        {pendiente && cual === "normal" ? "Armando tu rutina..." : etiqueta}
      </Button>

      {mostrarSinEquipo && (
        <>
          <Button
            variant="outlined"
            onClick={() => generar(true)}
            disabled={pendiente}
            fullWidth
          >
            {pendiente && cual === "sin-equipo"
              ? "Armando rutina sin equipo..."
              : "Generar rutina sin equipo"}
          </Button>
          <Typography variant="caption" color="text.secondary">
            Solo peso corporal, para cuando estas de viaje o sin acceso a tu
            equipamiento. Reemplaza tu rutina activa.
          </Typography>
        </>
      )}
    </Stack>
  );
}
