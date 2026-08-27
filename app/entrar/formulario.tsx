"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { entrar } from "./acciones";
import BotonEnlace from "../boton-enlace";

export default function FormularioEntrar() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  function enviar() {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await entrar(email, password);

      if (resultado.ok) {
        router.push(resultado.destino);
        router.refresh();
      } else {
        setError(resultado.error);
      }
    });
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
      <TextField
        label="Contraseña"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        required
      />
      <Button type="submit" variant="contained" disabled={pendiente} fullWidth>
        {pendiente ? "Entrando..." : "Entrar"}
      </Button>
      <BotonEnlace href="/registro" variant="text" fullWidth>
        Crear una cuenta
      </BotonEnlace>
      <BotonEnlace href="/recuperar" variant="text" fullWidth>
        Olvide mi contraseña
      </BotonEnlace>
    </Stack>
  );
}
