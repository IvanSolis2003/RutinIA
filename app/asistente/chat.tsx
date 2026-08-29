"use client";

import { useState, useTransition } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { LIMITE_MENSAJES_DIARIOS as LIMITE_DIARIO } from "@/lib/opciones";
import { RESPUESTAS_ARMADAS } from "@/lib/respuestas-armadas";
import { enviarMensaje } from "./acciones";

export type Mensaje = { id: string; rol: string; texto: string };

type Props = {
  historial: Mensaje[];
  restantesIniciales: number;
  limitadoPorLaBolsa?: boolean;
};

export default function Chat({ historial, restantesIniciales, limitadoPorLaBolsa }: Props) {
  const [mensajes, setMensajes] = useState<Mensaje[]>(historial);
  const [restantes, setRestantes] = useState(restantesIniciales);
  const [borrador, setBorrador] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  const agotado = restantes <= 0;

  function enviar() {
    const texto = borrador.trim();
    if (texto.length === 0 || agotado) return;

    setError(null);
    setBorrador("");
    setMensajes((previos) => [
      ...previos,
      { id: `local-${Date.now()}`, rol: "user", texto },
    ]);

    iniciarTransicion(async () => {
      const resultado = await enviarMensaje(texto);

      if (resultado.ok) {
        setMensajes((previos) => [
          ...previos,
          { id: `resp-${Date.now()}`, rol: "assistant", texto: resultado.texto },
        ]);
        setRestantes(resultado.restantes);
      } else {
        setError(resultado.error);
        if (resultado.error.startsWith("Agotaste")) setRestantes(0);
      }
    });
  }

  return (
    <Stack spacing={2.5}>
      <Stack spacing={1}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ justifyContent: "space-between", alignItems: "center" }}
        >
          <Typography variant="caption" color="text.secondary">
            {limitadoPorLaBolsa ? "Mensajes que quedan hoy" : "Mensajes de hoy"}
          </Typography>
          <Chip
            label={limitadoPorLaBolsa ? String(restantes) : `${restantes} de ${LIMITE_DIARIO}`}
            size="small"
            color={agotado ? "default" : restantes <= 3 ? "warning" : "primary"}
            variant={agotado ? "outlined" : "filled"}
          />
        </Stack>
        <LinearProgress
          variant="determinate"
          value={(restantes / Math.max(1, restantesIniciales || LIMITE_DIARIO)) * 100}
          color={agotado ? "inherit" : restantes <= 3 ? "warning" : "primary"}
          sx={{ height: 6, borderRadius: 3 }}
        />

        {limitadoPorLaBolsa && (
          <Typography variant="caption" color="text.secondary">
            El asistente comparte una cuota diaria entre todos, y hoy queda poca.
            Por eso ves menos de tus 20 mensajes.
          </Typography>
        )}
      </Stack>

      {mensajes.length > 0 && (
        <Stack spacing={1.5}>
          {mensajes.map((mensaje) => (
            <Box
              key={mensaje.id}
              sx={{
                alignSelf: mensaje.rol === "user" ? "flex-end" : "flex-start",
                maxWidth: "88%",
                px: 2,
                py: 1.25,
                borderRadius: 3,
                bgcolor: mensaje.rol === "user" ? "primary.main" : "background.paper",
                color: mensaje.rol === "user" ? "primary.contrastText" : "text.primary",
                border: mensaje.rol === "user" ? "none" : "1px solid",
                borderColor: "divider",
                whiteSpace: "pre-wrap",
              }}
            >
              <Typography variant="body2">{mensaje.texto}</Typography>
            </Box>
          ))}
          {pendiente && (
            <Typography variant="caption" color="text.secondary">
              Pensando...
            </Typography>
          )}
        </Stack>
      )}

      {error && <Alert severity="warning">{error}</Alert>}

      {agotado ? (
        <Alert severity="info">
          Se te acabaron los mensajes por hoy. Vuelven manana. Mientras tanto, abajo estan
          las dudas mas frecuentes ya respondidas.
        </Alert>
      ) : (
        <Stack spacing={1.5}>
          <TextField
            label="Preguntale al asistente"
            multiline
            minRows={2}
            value={borrador}
            onChange={(e) => setBorrador(e.target.value)}
            placeholder="Por ejemplo: puedo entrenar si tengo agujetas?"
            disabled={pendiente}
          />
          <Button
            variant="contained"
            onClick={enviar}
            disabled={pendiente || borrador.trim().length === 0}
            fullWidth
          >
            {pendiente ? "Enviando..." : "Enviar"}
          </Button>
        </Stack>
      )}

      <Stack spacing={1}>
        <Typography variant="h2">Dudas frecuentes</Typography>
        <Typography variant="caption" color="text.secondary">
          Estas no gastan mensajes.
        </Typography>
        <Box sx={{ mt: 1 }}>
          {RESPUESTAS_ARMADAS.map((item) => (
            <Accordion key={item.pregunta} disableGutters elevation={0}>
              <AccordionSummary>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {item.pregunta}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary">
                  {item.respuesta}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Stack>
    </Stack>
  );
}
