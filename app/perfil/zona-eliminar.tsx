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
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { eliminarMiCuenta } from "./acciones";

export default function ZonaEliminar({ email }: { email: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [escrito, setEscrito] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  const coincide = escrito.trim().toLowerCase() === email.toLowerCase();

  function eliminar() {
    setError(null);

    iniciarTransicion(async () => {
      const resultado = await eliminarMiCuenta(escrito);

      if (resultado.ok) {
        router.push("/entrar");
        router.refresh();
      } else {
        setError(resultado.error);
      }
    });
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant="h2">Eliminar mi cuenta</Typography>

      {error && <Alert severity="error">{error}</Alert>}

      <Button
        variant="outlined"
        color="error"
        fullWidth
        disabled={pendiente}
        onClick={() => {
          setEscrito("");
          setError(null);
          setAbierto(true);
        }}
      >
        Eliminar mi cuenta
      </Button>
      <Typography variant="caption" color="text.secondary">
        Borra tu cuenta, tus rutinas, tu historial, tus fotos y tus conversaciones.
        No se puede deshacer.
      </Typography>

      <Dialog open={abierto} onClose={() => setAbierto(false)} fullWidth maxWidth="xs">
        <DialogTitle>¿Eliminar tu cuenta?</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Se borra todo: tus datos personales, tu equipamiento, tus rutinas, el
            historial de entrenamiento, tus fotos de progreso y las conversaciones
            con el asistente. Esto no se puede deshacer.
          </DialogContentText>
          <DialogContentText sx={{ mb: 1.5 }}>
            Para confirmar, escribe <strong>{email}</strong>
          </DialogContentText>
          <TextField
            value={escrito}
            onChange={(e) => setEscrito(e.target.value)}
            placeholder={email}
            autoComplete="off"
            fullWidth
            size="small"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAbierto(false)}>Cancelar</Button>
          <Button
            color="error"
            variant="contained"
            disabled={!coincide || pendiente}
            onClick={eliminar}
          >
            {pendiente ? "Eliminando..." : "Eliminar para siempre"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
