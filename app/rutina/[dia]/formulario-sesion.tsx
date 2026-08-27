"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  aplicarDescarga,
  cambiarEjercicio,
  registrarSesion,
  type RegistroEnviado,
} from "./acciones";
import MiniaturaEjercicio from "../../miniatura-ejercicio";
import CronometroDescanso from "./cronometro-descanso";
import { formatearTiempo } from "@/lib/descanso";
import { rotularCantidad, rotularObjetivo, type TipoMedida } from "@/lib/medidas";

export type EjercicioDelDia = {
  id: string;
  nombre: string;
  grupo: string;
  imagen: string | null;
  targetSets: number;
  targetReps: number;
  tipoMedida: TipoMedida;
  targetKg: number | null;
  estancado: boolean;
  ultimo: { setsDone: number; repsDone: number; kgUsed: number | null } | null;
};

type Props = { dayOfWeek: number; ejercicios: EjercicioDelDia[]; descanso: number };

export default function FormularioSesion({ dayOfWeek, ejercicios, descanso }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [guardada, setGuardada] = useState(false);
  const [notas, setNotas] = useState("");
  const [pendiente, iniciarTransicion] = useTransition();
  const [descansando, setDescansando] = useState<{ vez: number; ejercicio: string } | null>(null);
  const [cambiado, setCambiado] = useState<string | null>(null);
  const [preguntando, setPreguntando] = useState<{ id: string; nombre: string } | null>(null);
  const [valores, setValores] = useState<Record<string, RegistroEnviado>>(() =>
    Object.fromEntries(
      ejercicios.map((ejercicio) => [
        ejercicio.id,
        {
          routineExerciseId: ejercicio.id,
          setsDone: String(ejercicio.targetSets),
          repsDone: String(ejercicio.targetReps),
          kgUsed: ejercicio.targetKg !== null ? String(ejercicio.targetKg) : "",
        },
      ])
    )
  );

  function cambiar(id: string, campo: keyof RegistroEnviado, valor: string) {
    setValores((previos) => ({ ...previos, [id]: { ...previos[id], [campo]: valor } }));
  }

  function sustituir(routineExerciseId: string, paraSiempre: boolean) {
    setPreguntando(null);
    setError(null);
    setCambiado(null);
    iniciarTransicion(async () => {
      const resultado = await cambiarEjercicio(routineExerciseId, paraSiempre);
      if (resultado.ok) {
        setCambiado(
          resultado.descartado
            ? `Cambiamos ${resultado.descartado} por ${resultado.nombre}. No te lo vamos a volver a proponer; puedes recuperarlo desde tu perfil.`
            : `Cambiamos ese ejercicio por ${resultado.nombre}.`
        );
        router.refresh();
      } else {
        setError(resultado.error);
      }
    });
  }

  function descargar(routineExerciseId: string) {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await aplicarDescarga(routineExerciseId);
      if (resultado.ok) router.refresh();
      else setError(resultado.error);
    });
  }

  function guardar() {
    setError(null);
    iniciarTransicion(async () => {
      const resultado = await registrarSesion(dayOfWeek, Object.values(valores), notas);

      if (resultado.ok) {
        setGuardada(true);
        router.refresh();
      } else {
        setError(resultado.error);
      }
    });
  }

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}
      {cambiado && (
        <Alert severity="info" onClose={() => setCambiado(null)}>
          {cambiado}
        </Alert>
      )}
      {guardada && (
        <Alert severity="success">
          Sesion registrada. Ajustamos tus objetivos para la proxima vez.
        </Alert>
      )}

      {ejercicios.map((ejercicio) => (
        <Card key={ejercicio.id}>
          <CardContent>
            <Stack spacing={2}>
              <Stack spacing={1}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                  <MiniaturaEjercicio
                    url={ejercicio.imagen}
                    nombre={ejercicio.nombre}
                    grupo={ejercicio.grupo}
                    lado={60}
                  />
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {ejercicio.nombre}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                  <Chip label={ejercicio.grupo} size="small" variant="outlined" />
                  <Chip
                    label={`Objetivo ${rotularObjetivo(
                      ejercicio.tipoMedida,
                      ejercicio.targetSets,
                      ejercicio.targetReps,
                      ejercicio.targetKg
                    )}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  {ejercicio.estancado && (
                    <Chip label="Estancado" size="small" color="warning" />
                  )}
                </Stack>
                {ejercicio.ultimo && (
                  <Typography variant="caption" color="text.secondary">
                    La vez pasada: {ejercicio.ultimo.setsDone} x{" "}
                    {ejercicio.ultimo.repsDone}
                    {ejercicio.ultimo.kgUsed !== null
                      ? ` con ${ejercicio.ultimo.kgUsed} kg`
                      : ""}
                  </Typography>
                )}
                {ejercicio.estancado && (
                  <Alert
                    severity="warning"
                    action={
                      ejercicio.targetKg !== null ? (
                        <Button
                          size="small"
                          color="inherit"
                          disabled={pendiente}
                          onClick={() => descargar(ejercicio.id)}
                        >
                          Descargar 10%
                        </Button>
                      ) : undefined
                    }
                  >
                    Llevas tres sesiones sin avanzar. Baja el peso y vuelve a
                    subir, o cambia el ejercicio.
                  </Alert>
                )}
              </Stack>

              <Stack direction="row" spacing={1.5}>
                <TextField
                  label="Series"
                  type="number"
                  value={valores[ejercicio.id].setsDone}
                  onChange={(e) => cambiar(ejercicio.id, "setsDone", e.target.value)}
                />
                <TextField
                  label={rotularCantidad(ejercicio.tipoMedida)}
                  type="number"
                  value={valores[ejercicio.id].repsDone}
                  onChange={(e) => cambiar(ejercicio.id, "repsDone", e.target.value)}
                />
                <TextField
                  label="Kg"
                  type="number"
                  value={valores[ejercicio.id].kgUsed}
                  onChange={(e) => cambiar(ejercicio.id, "kgUsed", e.target.value)}
                  placeholder="opcional"
                />
              </Stack>

              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  onClick={() =>
                    setDescansando((previo) => ({
                      vez: (previo?.vez ?? 0) + 1,
                      ejercicio: ejercicio.nombre,
                    }))
                  }
                >
                  Descansar {formatearTiempo(descanso)}
                </Button>
                <Button
                  variant="text"
                  size="small"
                  fullWidth
                  disabled={pendiente}
                  onClick={() => setPreguntando({ id: ejercicio.id, nombre: ejercicio.nombre })}
                >
                  No puedo hacerlo
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      ))}

      <TextField
        label="Notas"
        multiline
        minRows={2}
        value={notas}
        onChange={(e) => setNotas(e.target.value)}
        placeholder="Como te sentiste, molestias, lo que quieras recordar"
      />

      <Button variant="contained" onClick={guardar} disabled={pendiente} fullWidth>
        {pendiente ? "Guardando..." : "Guardar entrenamiento"}
      </Button>

      <Dialog open={preguntando !== null} onClose={() => setPreguntando(null)} fullWidth maxWidth="xs">
        {preguntando && (
          <>
            <DialogTitle>{preguntando.nombre}</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Te damos otro del mismo grupo muscular. Si el problema es una
                lesion o algo que no vas a poder hacer nunca, descartalo para
                siempre y no te lo volvemos a proponer.
              </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ flexWrap: "wrap", gap: 1, px: 3, pb: 2 }}>
              <Button onClick={() => setPreguntando(null)}>Cancelar</Button>
              <Button variant="outlined" onClick={() => sustituir(preguntando.id, false)}>
                Solo por hoy
              </Button>
              <Button variant="contained" onClick={() => sustituir(preguntando.id, true)}>
                Descartar siempre
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {descansando && (
        <>
          <Box sx={{ height: 168 }} aria-hidden />
          <CronometroDescanso
            key={descansando.vez}
            segundos={descanso}
            ejercicio={descansando.ejercicio}
            onCerrar={() => setDescansando(null)}
          />
        </>
      )}
    </Stack>
  );
}
