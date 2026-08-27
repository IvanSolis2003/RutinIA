"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { formatearTiempo } from "@/lib/descanso";

function avisar() {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate([180, 90, 180]);
  }

  try {
    const Contexto =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!Contexto) return;

    const contexto = new Contexto();
    const oscilador = contexto.createOscillator();
    const volumen = contexto.createGain();

    oscilador.frequency.value = 880;
    volumen.gain.setValueAtTime(0.0001, contexto.currentTime);
    volumen.gain.exponentialRampToValueAtTime(0.2, contexto.currentTime + 0.02);
    volumen.gain.exponentialRampToValueAtTime(0.0001, contexto.currentTime + 0.55);

    oscilador.connect(volumen);
    volumen.connect(contexto.destination);
    oscilador.start();
    oscilador.stop(contexto.currentTime + 0.6);
    oscilador.onended = () => contexto.close();
  } catch {
    // sin audio disponible: la vibracion y la pantalla ya avisan
  }
}

export default function CronometroDescanso({
  segundos,
  ejercicio,
  onCerrar,
}: {
  segundos: number;
  ejercicio: string;
  onCerrar: () => void;
}) {
  const [total, setTotal] = useState(segundos);
  const [restante, setRestante] = useState(segundos);
  const [pausado, setPausado] = useState(false);
  const [listo, setListo] = useState(false);
  const yaAviso = useRef(false);

  // El intervalo se desincroniza si el telefono bloquea la pantalla, asi que
  // el restante se calcula contra el reloj, no descontando de a un segundo.
  const finRef = useRef(0);
  const pausaRef = useRef(0);

  useEffect(() => {
    if (finRef.current === 0) {
      finRef.current = Date.now() + segundos * 1000;
    }

    if (pausado || listo) return;

    const tic = setInterval(() => {
      const quedan = Math.max(0, (finRef.current - Date.now()) / 1000);
      setRestante(quedan);

      if (quedan <= 0 && !yaAviso.current) {
        yaAviso.current = true;
        setListo(true);
        avisar();
      }
    }, 200);

    return () => clearInterval(tic);
  }, [pausado, listo, segundos]);

  const alternarPausa = useCallback(() => {
    setPausado((antes) => {
      if (antes) {
        finRef.current = Date.now() + pausaRef.current * 1000;
      } else {
        pausaRef.current = Math.max(0, (finRef.current - Date.now()) / 1000);
      }
      return !antes;
    });
  }, []);

  const sumar = useCallback((extra: number) => {
    yaAviso.current = false;
    setListo(false);

    if (pausado) {
      pausaRef.current += extra;
      setRestante(pausaRef.current);
      setTotal((t) => Math.max(t, pausaRef.current));
      return;
    }

    finRef.current += extra * 1000;
    const quedan = Math.max(0, (finRef.current - Date.now()) / 1000);
    setRestante(quedan);
    setTotal((t) => Math.max(t, quedan));
  }, [pausado]);

  const avance = total > 0 ? Math.min(100, ((total - restante) / total) * 100) : 100;

  return (
    <Paper
      elevation={8}
      sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (t) => t.zIndex.appBar + 1,
        borderRadius: "14px 14px 0 0",
        px: 2,
        pt: 1.5,
        pb: "calc(12px + env(safe-area-inset-bottom))",
      }}
      role="status"
      aria-live="polite"
    >
      <Stack spacing={1.25} sx={{ maxWidth: 560, mx: "auto" }}>
        <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", gap: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 0 }} noWrap>
            {listo ? "Descanso terminado" : `Descansando · ${ejercicio}`}
          </Typography>
          <IconButton size="small" onClick={onCerrar} aria-label="Cerrar el cronometro">
            <Box component="span" sx={{ fontSize: 18, lineHeight: 1 }}>
              ×
            </Box>
          </IconButton>
        </Stack>

        <Typography
          variant="h2"
          sx={{
            fontVariantNumeric: "tabular-nums",
            textAlign: "center",
            color: listo ? "success.main" : "text.primary",
          }}
        >
          {formatearTiempo(restante)}
        </Typography>

        <LinearProgress
          variant="determinate"
          value={avance}
          color={listo ? "success" : "primary"}
          sx={{ height: 6, borderRadius: 3 }}
        />

        <Stack direction="row" spacing={1}>
          <Button variant="outlined" size="small" fullWidth onClick={() => sumar(30)}>
            +30 s
          </Button>
          <Button
            variant="outlined"
            size="small"
            fullWidth
            onClick={alternarPausa}
            disabled={listo}
          >
            {pausado ? "Seguir" : "Pausar"}
          </Button>
          <Button variant="contained" size="small" fullWidth onClick={onCerrar}>
            {listo ? "Listo" : "Saltar"}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
