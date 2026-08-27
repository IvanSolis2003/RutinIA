"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { recuperarEjercicio } from "../rutina/[dia]/acciones";

export type Descartado = { id: string; nombre: string; grupo: string };

export default function EjerciciosDescartados({ ejercicios }: { ejercicios: Descartado[] }) {
  const router = useRouter();
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  function recuperar(id: string) {
    setAviso(null);
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await recuperarEjercicio(id);
      if (resultado.ok) {
        setAviso(`${resultado.nombre} vuelve a estar disponible.`);
        router.refresh();
      } else {
        setError(resultado.error);
      }
    });
  }

  return (
    <Stack spacing={1.5}>
      <Stack spacing={0.25}>
        <Typography variant="h2">Ejercicios descartados</Typography>
        <Typography variant="caption" color="text.secondary">
          {ejercicios.length === 0
            ? "Cuando descartes un ejercicio para siempre desde tu rutina, va a aparecer aqui."
            : "No te los proponemos al armar tus rutinas. Puedes recuperarlos cuando quieras."}
        </Typography>
      </Stack>

      {aviso && (
        <Alert severity="success" onClose={() => setAviso(null)}>
          {aviso}
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}

      {ejercicios.map((ejercicio) => (
        <Stack
          key={ejercicio.id}
          direction="row"
          spacing={1.5}
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography variant="body2" noWrap>
              {ejercicio.nombre}
            </Typography>
            <Chip
              label={ejercicio.grupo}
              size="small"
              variant="outlined"
              sx={{ alignSelf: "flex-start" }}
            />
          </Stack>
          <Button
            size="small"
            variant="outlined"
            disabled={pendiente}
            onClick={() => recuperar(ejercicio.id)}
            sx={{ flexShrink: 0 }}
          >
            Recuperar
          </Button>
        </Stack>
      ))}
    </Stack>
  );
}
