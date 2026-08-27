"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { NIVELES, OBJETIVOS, TIPOS_FOTO, DIAS_SUGERIDOS } from "@/lib/opciones";
import { guardarPerfil, type DatosPerfil } from "./acciones";
import { guardarEquipamiento } from "../acciones-equipamiento";
import SubirFoto from "../subir-foto";
import SelectorDias from "../selector-dias";
import { DURACIONES, DURACION_POR_DEFECTO } from "@/lib/motor-rutinas";
import ReconocerEquipo from "../reconocer-equipo";

type Equipo = { id: string; name: string };

type Props = {
  equipamiento: Equipo[];
  diasGuardados?: number[];
  minutosGuardados?: number | null;
};

const PASOS = ["Tus datos", "Equipamiento", "Fotos"];

const PERFIL_INICIAL: DatosPerfil = {
  name: "",
  age: "",
  heightCm: "",
  weightKg: "",
  level: "",
  goal: "",
  dias: DIAS_SUGERIDOS,
  minutos: DURACION_POR_DEFECTO,
};

export default function FormularioOnboarding({
  equipamiento,
  diasGuardados,
  minutosGuardados,
}: Props) {
  const router = useRouter();
  const [paso, setPaso] = useState(0);
  const [perfil, setPerfil] = useState<DatosPerfil>(() => ({
    ...PERFIL_INICIAL,
    dias: diasGuardados && diasGuardados.length > 0 ? diasGuardados : DIAS_SUGERIDOS,
    minutos: minutosGuardados ?? DURACION_POR_DEFECTO,
  }));
  const [equipos, setEquipos] = useState<string[]>([]);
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

  function agregarEquipos(ids: string[]) {
    setEquipos((previos) => [...new Set([...previos, ...ids])]);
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
          <SelectorDias
            dias={perfil.dias}
            onCambiar={(dias) => setPerfil((previo) => ({ ...previo, dias }))}
          />
          <TextField
            select
            label="Cuanto tiempo tienes por sesion"
            value={String(perfil.minutos)}
            onChange={(e) =>
              setPerfil((previo) => ({ ...previo, minutos: Number(e.target.value) }))
            }
            helperText="Recortamos los ejercicios accesorios para que la sesion quepa"
          >
            {DURACIONES.map((minutos) => (
              <MenuItem key={minutos} value={String(minutos)}>
                {minutos} minutos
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
          <ReconocerEquipo onDetectado={agregarEquipos} />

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
            <SubirFoto key={tipo.valor} tipo={tipo.valor} etiqueta={tipo.etiqueta} />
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
