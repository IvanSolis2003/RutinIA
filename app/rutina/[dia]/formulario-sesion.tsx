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
  type SerieEnviada,
} from "./acciones";
import MiniaturaEjercicio from "../../miniatura-ejercicio";
import CronometroDescanso from "./cronometro-descanso";
import DialogoDetalleEjercicio, { type DetalleEjercicio } from "../dialogo-detalle-ejercicio";
import { formatearTiempo } from "@/lib/descanso";
import { rotularCantidad, rotularObjetivo, type TipoMedida } from "@/lib/medidas";

export type EjercicioDelDia = {
  id: string;
  nombre: string;
  grupo: string;
  imagen: string | null;
  descripcion: string | null;
  targetSets: number;
  targetReps: number;
  tipoMedida: TipoMedida;
  targetKg: number | null;
  estancado: boolean;
  ultimo: { setsDone: number; repsDone: number; kgUsed: number | null } | null;
};

type SerieEnCurso = { repsDone: string; kgUsed: string; hecha: boolean };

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
  const [detalleEjercicio, setDetalleEjercicio] = useState<DetalleEjercicio | null>(null);
  const [series, setSeries] = useState<Record<string, SerieEnCurso[]>>(() =>
    Object.fromEntries(
      ejercicios.map((ejercicio) => [
        ejercicio.id,
        Array.from({ length: ejercicio.targetSets }, () => ({
          repsDone: String(ejercicio.targetReps),
          kgUsed: ejercicio.targetKg !== null ? String(ejercicio.targetKg) : "",
          hecha: false,
        })),
      ])
    )
  );

  function cambiarSerie(id: string, indice: number, campo: "repsDone" | "kgUsed", valor: string) {
    setSeries((previas) => ({
      ...previas,
      [id]: previas[id].map((s, i) => (i === indice ? { ...s, [campo]: valor } : s)),
    }));
  }

  function marcarSerie(id: string, indice: number, nombre: string) {
    const seDaPorHecha = !series[id][indice].hecha;

    setSeries((previas) => ({
      ...previas,
      [id]: previas[id].map((s, i) => (i === indice ? { ...s, hecha: seDaPorHecha } : s)),
    }));

    // Terminar una serie arranca el descanso: eran dos botones separados que
    // en la practica siempre se aprietan juntos.
    if (seDaPorHecha) {
      setDescansando((previo) => ({ vez: (previo?.vez ?? 0) + 1, ejercicio: nombre }));
    }
  }

  const hechas = Object.values(series).flat().filter((s) => s.hecha).length;
  const totales = Object.values(series).flat().length;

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

    const aEnviar: SerieEnviada[] = Object.entries(series).flatMap(([id, lista]) =>
      lista
        .map((s, indice) => ({ ...s, serie: indice + 1 }))
        .filter((s) => s.hecha)
        .map((s) => ({
          routineExerciseId: id,
          serie: s.serie,
          repsDone: s.repsDone,
          kgUsed: s.kgUsed,
        }))
    );

    if (aEnviar.length === 0) {
      setError("Marca al menos una serie con el boton Ok antes de guardar.");
      return;
    }

    iniciarTransicion(async () => {
      const resultado = await registrarSesion(dayOfWeek, aEnviar, notas);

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
                <Stack
                  direction="row"
                  spacing={1.5}
                  onClick={() =>
                    setDetalleEjercicio({
                      nombre: ejercicio.nombre,
                      grupo: ejercicio.grupo,
                      imagen: ejercicio.imagen,
                      descripcion: ejercicio.descripcion,
                      objetivo: `Objetivo: ${rotularObjetivo(
                        ejercicio.tipoMedida,
                        ejercicio.targetSets,
                        ejercicio.targetReps,
                        ejercicio.targetKg
                      )}`,
                    })
                  }
                  sx={{
                    alignItems: "center",
                    cursor: "pointer",
                    p: 0.75,
                    mx: -0.75,
                    borderRadius: 1.5,
                    transition: "background-color 0.15s ease",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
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

              <Stack spacing={1}>
                {series[ejercicio.id].map((serie, indice) => (
                  <Stack
                    key={indice}
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                  >
                    <Typography
                      variant="caption"
                      color={serie.hecha ? "primary.main" : "text.secondary"}
                      sx={{ width: 22, fontWeight: 600, flexShrink: 0 }}
                    >
                      {indice + 1}
                    </Typography>
                    <TextField
                      label={rotularCantidad(ejercicio.tipoMedida)}
                      type="number"
                      size="small"
                      value={serie.repsDone}
                      onChange={(e) => cambiarSerie(ejercicio.id, indice, "repsDone", e.target.value)}
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      label="Kg"
                      type="number"
                      size="small"
                      value={serie.kgUsed}
                      onChange={(e) => cambiarSerie(ejercicio.id, indice, "kgUsed", e.target.value)}
                      placeholder="opcional"
                      sx={{ flex: 1 }}
                    />
                    <Button
                      variant={serie.hecha ? "contained" : "outlined"}
                      size="small"
                      onClick={() => marcarSerie(ejercicio.id, indice, ejercicio.nombre)}
                      sx={{ minWidth: 52, flexShrink: 0 }}
                      aria-pressed={serie.hecha}
                      aria-label={`Serie ${indice + 1}${serie.hecha ? ", hecha" : ""}`}
                    >
                      {serie.hecha ? "✓" : "Ok"}
                    </Button>
                  </Stack>
                ))}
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
        {pendiente
          ? "Guardando..."
          : `Guardar entrenamiento (${hechas}/${totales} series)`}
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

      <DialogoDetalleEjercicio
        abierto={detalleEjercicio !== null}
        onCerrar={() => setDetalleEjercicio(null)}
        ejercicio={detalleEjercicio}
      />
    </Stack>
  );
}
