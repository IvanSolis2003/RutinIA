"use client";

import { useState, useTransition } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { LARGO_MINIMO_PASSWORD as LARGO_MINIMO } from "@/lib/opciones";
import { registrarse } from "./acciones";
import BotonEnlace from "../boton-enlace";

export default function FormularioRegistro() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeticion, setRepeticion] = useState("");
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  const cortaDeMas = password.length > 0 && password.length < LARGO_MINIMO;
  const noCoinciden = repeticion.length > 0 && password !== repeticion;

  function enviar() {
    setError(null);
    setAviso(null);
    iniciarTransicion(async () => {
      const resultado = await registrarse(email, password, repeticion, acepta);
      if (resultado.ok) setAviso(resultado.aviso);
      else setError(resultado.error);
    });
  }

  if (aviso) {
    return (
      <Stack spacing={2}>
        <Alert severity="success">{aviso}</Alert>
        <Typography variant="body2" color="text.secondary">
          Cuando confirmes tu correo, un administrador tiene que habilitar la
          cuenta antes de que puedas entrar. Te avisamos cuando pase.
        </Typography>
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
        autoComplete="email"
        required
      />
      <TextField
        label="Contraseña"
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

      <FormControlLabel
        control={
          <Checkbox
            checked={acepta}
            onChange={(e) => setAcepta(e.target.checked)}
            size="small"
          />
        }
        label={
          <Typography variant="body2" color="text.secondary">
            Acepto los <MuiLink href="/terminos">terminos de uso</MuiLink> y el{" "}
            <MuiLink href="/privacidad">aviso de privacidad</MuiLink>.
          </Typography>
        }
        sx={{ alignItems: "flex-start", ml: 0, mr: 0 }}
      />

      <Button
        type="submit"
        variant="contained"
        disabled={pendiente || cortaDeMas || noCoinciden || !acepta}
        fullWidth
      >
        {pendiente ? "Creando tu cuenta..." : "Crear mi cuenta"}
      </Button>

      <BotonEnlace href="/entrar" variant="text" fullWidth>
        Ya tengo cuenta
      </BotonEnlace>
    </Stack>
  );
}
