"use client";

import { useState, useTransition } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { LARGO_MINIMO_PASSWORD as LARGO_MINIMO } from "@/lib/opciones";
import { reiniciarPassword } from "../acciones";
import BotonEnlace from "../../boton-enlace";

export default function FormularioNueva({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [repeticion, setRepeticion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  const cortaDeMas = password.length > 0 && password.length < LARGO_MINIMO;
  const noCoinciden = repeticion.length > 0 && password !== repeticion;

  function enviar() {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await reiniciarPassword(token, password, repeticion);
      if (resultado.ok) setAviso(resultado.aviso);
      else setError(resultado.error);
    });
  }

  if (aviso) {
    return (
      <Stack spacing={2}>
        <Alert severity="success">{aviso}</Alert>
        <BotonEnlace href="/entrar" variant="contained" fullWidth>
          Ir a entrar
        </BotonEnlace>
      </Stack>
    );
  }

  return (
    <Stack
      component="form"
      spacing={2}
      onSubmit={(e) => {
        e.preventDefault();
        enviar();
      }}
    >
      {error && <Alert severity="error">{error}</Alert>}

      <TextField
        label="Contraseña nueva"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password"
        required
        error={cortaDeMas}
        helperText={cortaDeMas ? `Al menos ${LARGO_MINIMO} caracteres` : " "}
      />
      <TextField
        label="Repite la contraseña"
        type="password"
        value={repeticion}
        onChange={(e) => setRepeticion(e.target.value)}
        autoComplete="new-password"
        required
        error={noCoinciden}
        helperText={noCoinciden ? "No coinciden" : " "}
      />

      <Button
        type="submit"
        variant="contained"
        disabled={pendiente || cortaDeMas || noCoinciden}
        fullWidth
      >
        {pendiente ? "Guardando..." : "Guardar contraseña"}
      </Button>
    </Stack>
  );
}
