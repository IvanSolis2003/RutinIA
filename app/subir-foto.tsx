"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { firmarSubida, guardarFoto } from "./acciones-fotos";
import GuiaPostura from "./guia-postura";

type Props = {
  tipo: string;
  etiqueta: string;
  mostrarGuia?: boolean;
  onSubida?: (url: string) => void;
};

export default function SubirFoto({ tipo, etiqueta, mostrarGuia = true, onSubida }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [lista, setLista] = useState(false);
  const [subiendo, setSubiendo] = useState(false);

  async function subir(archivo: File) {
    setError(null);
    setSubiendo(true);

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

      setLista(true);
      onSubida?.(subida.secure_url);
      router.refresh();
    } catch {
      setError("No se pudo subir la foto. Revisa tu conexion.");
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <Card>
      <CardContent>
        <Stack spacing={1.5}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {etiqueta}
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}
          {mostrarGuia && <GuiaPostura tipo={tipo} />}

          {lista ? (
            <Alert
              severity="success"
              action={
                <Button size="small" color="inherit" onClick={() => setLista(false)}>
                  Otra
                </Button>
              }
            >
              Foto guardada
            </Alert>
          ) : (
            <Button
              variant="outlined"
              component="label"
              fullWidth
              disabled={subiendo}
              startIcon={subiendo ? <CircularProgress size={18} /> : undefined}
            >
              {subiendo ? "Subiendo..." : "Tomar o elegir foto"}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={(e) => {
                  const archivo = e.target.files?.[0];
                  if (archivo) subir(archivo);
                  e.target.value = "";
                }}
              />
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
