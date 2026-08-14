"use client";

import { useEffect, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CircularProgress from "@mui/material/CircularProgress";
import MenuItem from "@mui/material/MenuItem";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { AZUL_ELECTRICO } from "@/lib/colores";
import { CONEXIONES, RUTA_MODELO, RUTA_WASM, type Punto } from "@/lib/pose";

export type FotoComparable = {
  id: string;
  url: string;
  tipo: string;
  fecha: string;
  pesoKg: number | null;
};

type Props = { fotos: FotoComparable[] };

type EstadoPose = "apagado" | "cargando" | "listo" | "sin-soporte";

export default function Comparador({ fotos }: Props) {
  const masVieja = fotos[fotos.length - 1];
  const masNueva = fotos[0];

  const [idA, setIdA] = useState(masVieja.id);
  const [idB, setIdB] = useState(masNueva.id);
  const [modo, setModo] = useState<"lado" | "encima">("lado");
  const [opacidad, setOpacidad] = useState(50);
  const [estadoPose, setEstadoPose] = useState<EstadoPose>("apagado");
  const [detectadas, setDetectadas] = useState(0);

  const lienzoA = useRef<HTMLCanvasElement | null>(null);
  const lienzoB = useRef<HTMLCanvasElement | null>(null);
  const imagenA = useRef<HTMLImageElement | null>(null);
  const imagenB = useRef<HTMLImageElement | null>(null);
  const detector = useRef<{ detect: (imagen: HTMLImageElement) => { landmarks: Punto[][] } } | null>(null);

  const fotoA = fotos.find((f) => f.id === idA) ?? masVieja;
  const fotoB = fotos.find((f) => f.id === idB) ?? masNueva;

  function limpiar(lienzo: HTMLCanvasElement | null) {
    const contexto = lienzo?.getContext("2d");
    if (lienzo && contexto) contexto.clearRect(0, 0, lienzo.width, lienzo.height);
  }

  function dibujar(imagen: HTMLImageElement | null, lienzo: HTMLCanvasElement | null) {
    if (!imagen || !lienzo || !detector.current) return false;

    const contexto = lienzo.getContext("2d");
    if (!contexto) return false;

    lienzo.width = imagen.clientWidth;
    lienzo.height = imagen.clientHeight;
    contexto.clearRect(0, 0, lienzo.width, lienzo.height);

    let resultado;
    try {
      resultado = detector.current.detect(imagen);
    } catch {
      return false;
    }

    const puntos = resultado.landmarks?.[0];
    if (!puntos || puntos.length === 0) return false;

    const aPixel = (punto: Punto) => ({ x: punto.x * lienzo.width, y: punto.y * lienzo.height });

    contexto.strokeStyle = AZUL_ELECTRICO;
    contexto.lineWidth = 3;
    contexto.lineCap = "round";

    for (const [desde, hasta] of CONEXIONES) {
      const a = puntos[desde];
      const b = puntos[hasta];
      if (!a || !b) continue;

      const pa = aPixel(a);
      const pb = aPixel(b);
      contexto.beginPath();
      contexto.moveTo(pa.x, pa.y);
      contexto.lineTo(pb.x, pb.y);
      contexto.stroke();
    }

    contexto.fillStyle = "#FFFFFF";
    contexto.strokeStyle = AZUL_ELECTRICO;
    contexto.lineWidth = 2;

    for (const indice of new Set(CONEXIONES.flat())) {
      const punto = puntos[indice];
      if (!punto) continue;

      const p = aPixel(punto);
      contexto.beginPath();
      contexto.arc(p.x, p.y, 4, 0, Math.PI * 2);
      contexto.fill();
      contexto.stroke();
    }

    return true;
  }

  async function alternarPose() {
    if (estadoPose === "listo") {
      setEstadoPose("apagado");
      setDetectadas(0);
      limpiar(lienzoA.current);
      limpiar(lienzoB.current);
      return;
    }

    if (estadoPose === "cargando") return;

    setEstadoPose("cargando");

    try {
      const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks(RUTA_WASM);

      detector.current = await PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: RUTA_MODELO },
        runningMode: "IMAGE",
        numPoses: 1,
      });

      const okA = dibujar(imagenA.current, lienzoA.current);
      const okB = dibujar(imagenB.current, lienzoB.current);

      setDetectadas(Number(okA) + Number(okB));
      setEstadoPose("listo");
    } catch {
      setEstadoPose("sin-soporte");
    }
  }

  useEffect(() => {
    if (estadoPose !== "listo") return;

    const okA = dibujar(imagenA.current, lienzoA.current);
    const okB = dibujar(imagenB.current, lienzoB.current);
    setDetectadas(Number(okA) + Number(okB));
  }, [idA, idB, modo, estadoPose]);

  const marcoSx = {
    position: "relative" as const,
    width: "100%",
    aspectRatio: "3 / 4",
    borderRadius: 2,
    overflow: "hidden",
    bgcolor: "background.default",
  };

  const imagenSx = {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
    display: "block",
  };

  const lienzoSx = {
    position: "absolute" as const,
    inset: 0,
    width: "100%",
    height: "100%",
    pointerEvents: "none" as const,
  };

  return (
    <Stack spacing={2.5}>
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <TextField
              select
              label="Foto anterior"
              value={idA}
              onChange={(e) => setIdA(e.target.value)}
            >
              {fotos.map((foto) => (
                <MenuItem key={foto.id} value={foto.id}>
                  {foto.fecha} · {foto.tipo}
                  {foto.pesoKg !== null ? ` · ${foto.pesoKg} kg` : ""}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Foto actual"
              value={idB}
              onChange={(e) => setIdB(e.target.value)}
            >
              {fotos.map((foto) => (
                <MenuItem key={foto.id} value={foto.id}>
                  {foto.fecha} · {foto.tipo}
                  {foto.pesoKg !== null ? ` · ${foto.pesoKg} kg` : ""}
                </MenuItem>
              ))}
            </TextField>

            {fotoA.tipo !== fotoB.tipo && (
              <Alert severity="warning">
                Estas comparando una foto de {fotoA.tipo} con una de {fotoB.tipo}. Para
                que sirva, compara el mismo angulo.
              </Alert>
            )}

            <ToggleButtonGroup
              value={modo}
              exclusive
              fullWidth
              onChange={(_, valor) => valor && setModo(valor)}
            >
              <ToggleButton value="lado">Lado a lado</ToggleButton>
              <ToggleButton value="encima">Superpuestas</ToggleButton>
            </ToggleButtonGroup>
          </Stack>
        </CardContent>
      </Card>

      {modo === "lado" ? (
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
          <Stack spacing={0.5}>
            <Box sx={marcoSx}>
              <Box
                component="img"
                ref={imagenA}
                src={fotoA.url}
                alt={`Foto de ${fotoA.fecha}`}
                crossOrigin="anonymous"
                sx={imagenSx}
              />
              <Box component="canvas" ref={lienzoA} sx={lienzoSx} />
            </Box>
            <Typography variant="caption" color="text.secondary">
              {fotoA.fecha}
              {fotoA.pesoKg !== null ? ` · ${fotoA.pesoKg} kg` : ""}
            </Typography>
          </Stack>
          <Stack spacing={0.5}>
            <Box sx={marcoSx}>
              <Box
                component="img"
                ref={imagenB}
                src={fotoB.url}
                alt={`Foto de ${fotoB.fecha}`}
                crossOrigin="anonymous"
                sx={imagenSx}
              />
              <Box component="canvas" ref={lienzoB} sx={lienzoSx} />
            </Box>
            <Typography variant="caption" color="text.secondary">
              {fotoB.fecha}
              {fotoB.pesoKg !== null ? ` · ${fotoB.pesoKg} kg` : ""}
            </Typography>
          </Stack>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          <Box sx={marcoSx}>
            <Box
              component="img"
              ref={imagenA}
              src={fotoA.url}
              alt={`Foto de ${fotoA.fecha}`}
              crossOrigin="anonymous"
              sx={imagenSx}
            />
            <Box component="canvas" ref={lienzoA} sx={lienzoSx} />
            <Box sx={{ position: "absolute", inset: 0, opacity: opacidad / 100 }}>
              <Box
                component="img"
                ref={imagenB}
                src={fotoB.url}
                alt={`Foto de ${fotoB.fecha}`}
                crossOrigin="anonymous"
                sx={imagenSx}
              />
              <Box component="canvas" ref={lienzoB} sx={lienzoSx} />
            </Box>
          </Box>
          <Stack spacing={0.5}>
            <Typography variant="caption" color="text.secondary">
              {opacidad}% de la foto actual sobre la anterior
            </Typography>
            <Slider
              value={opacidad}
              onChange={(_, valor) => setOpacidad(valor as number)}
              min={0}
              max={100}
              aria-label="Mezcla entre las dos fotos"
            />
          </Stack>
        </Stack>
      )}

      <Card>
        <CardContent>
          <Stack spacing={1.5}>
            <Button
              variant={estadoPose === "listo" ? "contained" : "outlined"}
              onClick={alternarPose}
              disabled={estadoPose === "cargando" || estadoPose === "sin-soporte"}
              startIcon={estadoPose === "cargando" ? <CircularProgress size={18} /> : undefined}
              fullWidth
            >
              {estadoPose === "cargando"
                ? "Cargando deteccion de postura..."
                : estadoPose === "listo"
                  ? "Ocultar postura"
                  : "Mostrar postura"}
            </Button>

            {estadoPose === "apagado" && (
              <Typography variant="caption" color="text.secondary">
                Dibuja tu esqueleto sobre cada foto para que puedas alinearlas. La primera
                vez descarga unos 17 MB y despues queda en cache.
              </Typography>
            )}

            {estadoPose === "listo" && detectadas < 2 && (
              <Alert severity="warning">
                {detectadas === 0
                  ? "No pudimos detectar tu cuerpo en ninguna de las dos fotos. Necesita el cuerpo entero y buena luz."
                  : "Solo detectamos tu cuerpo en una de las dos fotos."}
              </Alert>
            )}

            {estadoPose === "listo" && detectadas === 2 && (
              <Alert severity="success">
                Postura detectada en las dos fotos. Compara la linea de hombros y caderas.
              </Alert>
            )}

            {estadoPose === "sin-soporte" && (
              <Alert severity="info">
                Tu navegador no pudo cargar la deteccion de postura. La comparacion visual
                sigue funcionando igual.
              </Alert>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
