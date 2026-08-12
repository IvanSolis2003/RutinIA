"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { NIVELES, OBJETIVOS, TIPOS_FOTO } from "@/lib/opciones";
import {
  firmarSubida,
  guardarEquipamiento,
  guardarFoto,
  guardarPerfil,
  type DatosPerfil,
} from "./acciones";
import GuiaPostura from "./guia-postura";

type Equipo = { id: string; name: string };

type Props = { equipamiento: Equipo[] };

const PASOS = ["Tus datos", "Equipamiento", "Fotos"];

const PERFIL_INICIAL: DatosPerfil = {
  email: "",
  name: "",
  age: "",
  heightCm: "",
  weightKg: "",
  level: "",
  goal: "",
};

export default function FormularioOnboarding({ equipamiento }: Props) {
  const router = useRouter();
  const [paso, setPaso] = useState(0);
  const [perfil, setPerfil] = useState<DatosPerfil>(PERFIL_INICIAL);
  const [equipos, setEquipos] = useState<string[]>([]);
  const [fotos, setFotos] = useState<Record<string, string>>({});
  const [subiendo, setSubiendo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  function cambiar(campo: keyof DatosPerfil, valor: string) {
    setPerfil((previo) => ({ ...previo, [campo]: valor }));
  }

  function alternarEquipo(id: string) {
    setEquipos((previos) =>
      previos.includes(id) ? previos.filter((x) => x !== id) : [...previos, id]
    );
  }

  function confirmarPerfil() {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await guardarPerfil(perfil);
      if (resultado.ok) setPaso(1);
      else setError(resultado.error);
    });
  }

  function confirmarEquipamiento() {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await guardarEquipamiento(equipos);
      if (resultado.ok) setPaso(2);
      else setError(resultado.error);
    });
  }

  async function subirFoto(tipo: string, archivo: File) {
    setError(null);
    setSubiendo(tipo);

    try {
      const firmada = await firmarSubida();

      if (!firmada.ok) {
        setError(firmada.error);
        return;
      }

      const { cloudName, apiKey, timestamp, folder, signature } = firmada.firma;
      const cuerpo = new FormData();
      cuerpo.append("file", archivo);
      cuerpo.append("api_key", apiKey);
      cuerpo.append("timestamp", String(timestamp));
      cuerpo.append("folder", folder);
      cuerpo.append("signature", signature);

      const respuesta = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: cuerpo }
      );

      if (!respuesta.ok) {
        setError("Cloudinary rechazo la subida. Intenta de nuevo.");
        return;
      }

      const subida = (await respuesta.json()) as { secure_url: string };
      const guardada = await guardarFoto(tipo, subida.secure_url);

      if (!guardada.ok) {
        setError(guardada.error);
        return;
      }

      setFotos((previas) => ({ ...previas, [tipo]: subida.secure_url }));
    } catch {
      setError("No se pudo subir la foto. Revisa tu conexion.");
    } finally {
      setSubiendo(null);
    }
  }

  return (
    <Stack spacing={3}>
      <Stepper activeStep={paso} alternativeLabel>
        {PASOS.map((etiqueta) => (
          <Step key={etiqueta}>
            <StepLabel>{etiqueta}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && <Alert severity="error">{error}</Alert>}

      {paso === 0 && (
        <Stack spacing={2}>
          <TextField
            label="Correo"
            type="email"
            value={perfil.email}
            onChange={(e) => cambiar("email", e.target.value)}
            autoComplete="email"
            required
          />
          <TextField
            label="Nombre"
            value={perfil.name}
            onChange={(e) => cambiar("name", e.target.value)}
            autoComplete="name"
          />
          <Stack direction="row" spacing={2}>
            <TextField
              label="Edad"
              type="number"
              value={perfil.age}
              onChange={(e) => cambiar("age", e.target.value)}
            />
            <TextField
              label="Altura (cm)"
              type="number"
              value={perfil.heightCm}
              onChange={(e) => cambiar("heightCm", e.target.value)}
            />
          </Stack>
          <TextField
            label="Peso (kg)"
            type="number"
            value={perfil.weightKg}
            onChange={(e) => cambiar("weightKg", e.target.value)}
          />
          <TextField
            select
            label="Nivel"
            value={perfil.level}
            onChange={(e) => cambiar("level", e.target.value)}
            required
          >
            {NIVELES.map((nivel) => (
              <MenuItem key={nivel.valor} value={nivel.valor}>
                {nivel.etiqueta} — {nivel.detalle}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Objetivo"
            value={perfil.goal}
            onChange={(e) => cambiar("goal", e.target.value)}
            required
          >
            {OBJETIVOS.map((objetivo) => (
              <MenuItem key={objetivo.valor} value={objetivo.valor}>
                {objetivo.etiqueta} — {objetivo.detalle}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" onClick={confirmarPerfil} disabled={pendiente} fullWidth>
            {pendiente ? "Guardando..." : "Continuar"}
          </Button>
        </Stack>
      )}

      {paso === 1 && (
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Marca lo que tengas disponible. Si no tienes nada, elige solo peso
            corporal.
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {equipamiento.map((equipo) => (
              <Chip
                key={equipo.id}
                label={equipo.name}
                onClick={() => alternarEquipo(equipo.id)}
                color={equipos.includes(equipo.id) ? "primary" : "default"}
                variant={equipos.includes(equipo.id) ? "filled" : "outlined"}
                sx={{ height: 40, fontSize: "0.95rem" }}
              />
            ))}
          </Box>
          <Stack direction="row" spacing={2}>
            <Button variant="outlined" onClick={() => setPaso(0)} fullWidth>
              Atras
            </Button>
            <Button
              variant="contained"
              onClick={confirmarEquipamiento}
              disabled={pendiente || equipos.length === 0}
              fullWidth
            >
              {pendiente ? "Guardando..." : "Continuar"}
            </Button>
          </Stack>
        </Stack>
      )}

      {paso === 2 && (
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Sacate una foto de frente y otra de perfil, con ropa ajustada y buena
            luz. Te van a servir para comparar tu progreso mas adelante.
          </Typography>

          {TIPOS_FOTO.map((tipo) => (
            <Card key={tipo.valor}>
              <CardContent>
                <Stack spacing={1.5}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {tipo.etiqueta}
                  </Typography>
                  <GuiaPostura tipo={tipo.valor} />
                  {fotos[tipo.valor] ? (
                    <Alert severity="success">Foto guardada</Alert>
                  ) : (
                    <Button
                      variant="outlined"
                      component="label"
                      fullWidth
                      disabled={subiendo !== null}
                      startIcon={
                        subiendo === tipo.valor ? <CircularProgress size={18} /> : undefined
                      }
                    >
                      {subiendo === tipo.valor ? "Subiendo..." : "Tomar o elegir foto"}
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        hidden
                        onChange={(e) => {
                          const archivo = e.target.files?.[0];
                          if (archivo) subirFoto(tipo.valor, archivo);
                          e.target.value = "";
                        }}
                      />
                    </Button>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}

          <Stack direction="row" spacing={2}>
            <Button variant="outlined" onClick={() => setPaso(1)} fullWidth>
              Atras
            </Button>
            <Button variant="contained" onClick={() => router.push("/rutina")} fullWidth>
              Finalizar
            </Button>
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}
