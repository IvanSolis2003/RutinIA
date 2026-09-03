"use client";

import { useState } from "react";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import MiniaturaEjercicio from "../miniatura-ejercicio";
import DialogoDetalleEjercicio from "./dialogo-detalle-ejercicio";
import { rotularObjetivo, comoMedida } from "@/lib/medidas";

type Props = {
  id: string;
  nombre: string;
  grupo: string;
  imagen: string | null;
  descripcion: string | null;
  tipoMedida: string;
  targetSets: number;
  targetReps: number;
  targetKg: number | null;
  estancado: boolean;
};

export default function FilaEjercicio({
  nombre,
  grupo,
  imagen,
  descripcion,
  tipoMedida,
  targetSets,
  targetReps,
  targetKg,
  estancado,
}: Props) {
  const [abierto, setAbierto] = useState(false);

  const objetivoTexto = rotularObjetivo(
    comoMedida(tipoMedida),
    targetSets,
    targetReps,
    targetKg
  );

  return (
    <>
      <Stack
        direction="row"
        spacing={2}
        onClick={() => setAbierto(true)}
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "pointer",
          p: 1,
          mx: -1,
          borderRadius: 2,
          transition: "background-color 0.15s ease",
          "&:hover": {
            bgcolor: "action.hover",
          },
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
          <MiniaturaEjercicio url={imagen} nombre={nombre} grupo={grupo} />
          <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {nombre}
            </Typography>
            <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5 }}>
              <Chip label={grupo} size="small" variant="outlined" />
              {estancado && <Chip label="Estancado" size="small" color="warning" />}
            </Stack>
          </Stack>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
          {objetivoTexto}
        </Typography>
      </Stack>

      <DialogoDetalleEjercicio
        abierto={abierto}
        onCerrar={() => setAbierto(false)}
        ejercicio={{
          nombre,
          grupo,
          imagen,
          descripcion,
          objetivo: `Objetivo: ${objetivoTexto}`,
        }}
      />
    </>
  );
}
