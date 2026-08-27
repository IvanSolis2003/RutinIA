"use client";

import { useState, useTransition } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { pedirReinicio } from "./acciones";
import BotonEnlace from "../boton-enlace";

export default function FormularioRecuperar() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  function enviar() {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await pedirReinicio(email);
      if (resultado.ok) setAviso(resultado.aviso);
      else setError(resultado.error);
    });
  }

  if (aviso) {
    return (
      <Stack spacing={2}>
        <Alert severity="success">{aviso}</Alert>
        <BotonEnlace href="/entrar" variant="outlined" fullWidth>
          Volver a entrar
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
        label="Correo"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="username"
        required
      />

      <Button type="submit" variant="contained" disabled={pendiente} fullWidth>
        {pendiente ? "Enviando..." : "Enviarme el enlace"}
      </Button>

      <BotonEnlace href="/entrar" variant="text" fullWidth>
        Volver a entrar
      </BotonEnlace>
    </Stack>
  );
}
