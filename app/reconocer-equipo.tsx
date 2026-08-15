"use client";

import { useState, useTransition } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { reconocerEquipamiento } from "./acciones-equipamiento";

const LADO_MAXIMO = 1024;
const CALIDAD = 0.8;

type Props = { onDetectado: (equipmentIds: string[]) => void };

async function comprimir(archivo: File): Promise<{ base64: string; tipo: string }> {
  const url = URL.createObjectURL(archivo);

  try {
    const imagen = await new Promise<HTMLImageElement>((resolver, rechazar) => {
      const img = new Image();
      img.onload = () => resolver(img);
      img.onerror = () => rechazar(new Error("no se pudo leer la imagen"));
      img.src = url;
    });

    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
    const ancho = Math.round(imagen.width * escala);
    const alto = Math.round(imagen.height * escala);

    const lienzo = document.createElement("canvas");
    lienzo.width = ancho;
    lienzo.height = alto;

    const contexto = lienzo.getContext("2d");
    if (!contexto) throw new Error("sin contexto de canvas");

    contexto.drawImage(imagen, 0, 0, ancho, alto);

    const datos = lienzo.toDataURL("image/jpeg", CALIDAD);
    return { base64: datos.split(",")[1], tipo: "image/jpeg" };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ReconocerEquipo({ onDetectado }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [detectados, setDetectados] = useState<string[] | null>(null);
  const [confianza, setConfianza] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  async function analizar(archivo: File) {
    setError(null);
    setDetectados(null);

    let comprimida;
    try {
      comprimida = await comprimir(archivo);
    } catch {
      setError("No pudimos procesar esa foto. Prueba con otra.");
      return;
    }

    iniciarTransicion(async () => {
      const resultado = await reconocerEquipamiento(comprimida.base64, comprimida.tipo);

      if (!resultado.ok) {
        setError(resultado.error);
        return;
      }

      setDetectados(resultado.nombres);
      setConfianza(resultado.confianza);

      if (resultado.equipmentIds.length > 0) {
        onDetectado(resultado.equipmentIds);
      }
    });
  }

  return (
    <Card>
      <CardContent>
        <Stack spacing={1.5}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            ¿No sabes que tienes?
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Sacale una foto a tu equipamiento y lo marcamos por ti. Despues
            puedes corregir lo que haga falta.
          </Typography>

          {error && <Alert severity="warning">{error}</Alert>}

          {detectados !== null && (
            detectados.length > 0 ? (
              <Alert severity={confianza === "baja" ? "warning" : "success"}>
                <Stack spacing={1}>
                  <span>
                    {confianza === "baja"
                      ? "Creemos ver esto, pero revisalo:"
                      : "Reconocimos esto y ya quedo marcado:"}
                  </span>
                  <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.5 }}>
                    {detectados.map((nombre) => (
                      <Chip key={nombre} label={nombre} size="small" color="primary" />
                    ))}
                  </Stack>
                </Stack>
              </Alert>
            ) : (
              <Alert severity="info">
                No reconocimos nada de nuestro catalogo en esa foto. Prueba con
                mas luz, mas cerca, o marcalo a mano.
              </Alert>
            )
          )}

          <Button
            variant="outlined"
            component="label"
            fullWidth
            disabled={pendiente}
            startIcon={pendiente ? <CircularProgress size={18} /> : undefined}
          >
            {pendiente ? "Analizando..." : "Sacar foto de mi equipamiento"}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(e) => {
                const archivo = e.target.files?.[0];
                if (archivo) analizar(archivo);
                e.target.value = "";
              }}
            />
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
