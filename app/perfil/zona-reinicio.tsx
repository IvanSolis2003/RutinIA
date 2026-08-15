"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { borrarConversacion, reiniciarEntrenamiento } from "./acciones";

type Accion = "entrenamiento" | "conversacion";

const TEXTOS: Record<Accion, { titulo: string; aviso: string; boton: string }> = {
  entrenamiento: {
    titulo: "¿Reiniciar tu entrenamiento?",
    aviso:
      "Se borran todas tus rutinas, las sesiones registradas y el historial de series y pesos. Tus datos personales, tu equipamiento y tus fotos de progreso no se tocan. Esto no se puede deshacer.",
    boton: "Si, reiniciar",
  },
  conversacion: {
    titulo: "¿Borrar la conversacion?",
    aviso:
      "Se borra todo el historial del asistente. No afecta tu rutina ni tus datos.",
    boton: "Si, borrar",
  },
};

export default function ZonaReinicio() {
  const router = useRouter();
  const [abierto, setAbierto] = useState<Accion | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  function confirmar(accion: Accion) {
    setAbierto(null);
    setMensaje(null);
    setError(null);

    iniciarTransicion(async () => {
      const resultado =
        accion === "entrenamiento" ? await reiniciarEntrenamiento() : await borrarConversacion();

      if (resultado.ok) {
        setMensaje(resultado.mensaje);
        router.refresh();
      } else {
        setError(resultado.error);
      }
    });
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant="h2">Reiniciar</Typography>

      {mensaje && (
        <Alert severity="success" onClose={() => setMensaje(null)}>
          {mensaje}
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}

      <Button
        variant="outlined"
        color="error"
        fullWidth
        disabled={pendiente}
        onClick={() => setAbierto("entrenamiento")}
      >
        Reiniciar mi entrenamiento
      </Button>
      <Typography variant="caption" color="text.secondary">
        Borra rutinas y sesiones para empezar de cero. Mantiene tus datos, tu
        equipamiento y tus fotos.
      </Typography>

      <Button
        variant="outlined"
        color="inherit"
        fullWidth
        disabled={pendiente}
        onClick={() => setAbierto("conversacion")}
        sx={{ mt: 1 }}
      >
        Borrar conversacion del asistente
      </Button>

      <Dialog open={abierto !== null} onClose={() => setAbierto(null)}>
        {abierto && (
          <>
            <DialogTitle>{TEXTOS[abierto].titulo}</DialogTitle>
            <DialogContent>
              <DialogContentText>{TEXTOS[abierto].aviso}</DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setAbierto(null)}>Cancelar</Button>
              <Button color="error" variant="contained" onClick={() => confirmar(abierto)}>
                {TEXTOS[abierto].boton}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Stack>
  );
}
