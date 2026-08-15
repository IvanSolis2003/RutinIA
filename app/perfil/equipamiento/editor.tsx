"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { guardarEquipamiento } from "../../acciones-equipamiento";
import { generarRutina } from "../../rutina/acciones";
import ReconocerEquipo from "../../reconocer-equipo";

type Equipo = { id: string; name: string };

type Props = {
  catalogo: Equipo[];
  seleccionInicial: string[];
  tieneRutina: boolean;
  ejerciciosHuerfanos: number;
};

export default function EditorEquipamiento({
  catalogo,
  seleccionInicial,
  tieneRutina,
  ejerciciosHuerfanos,
}: Props) {
  const router = useRouter();
  const [seleccion, setSeleccion] = useState<string[]>(seleccionInicial);
  const [guardado, setGuardado] = useState(false);
  const [regenerada, setRegenerada] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  const cambio =
    seleccion.length !== seleccionInicial.length ||
    seleccion.some((id) => !seleccionInicial.includes(id));

  function alternar(id: string) {
    setGuardado(false);
    setSeleccion((previos) =>
      previos.includes(id) ? previos.filter((x) => x !== id) : [...previos, id]
    );
  }

  function agregar(ids: string[]) {
    setGuardado(false);
    setSeleccion((previos) => [...new Set([...previos, ...ids])]);
  }

  function guardar() {
    setError(null);
    setRegenerada(false);

    iniciarTransicion(async () => {
      const resultado = await guardarEquipamiento(seleccion);

      if (resultado.ok) {
        setGuardado(true);
        router.refresh();
      } else {
        setError(resultado.error);
      }
    });
  }

  function regenerar() {
    setError(null);

    iniciarTransicion(async () => {
      const resultado = await generarRutina(false);

      if (resultado.ok) {
        setRegenerada(true);
        setGuardado(false);
        router.refresh();
      } else {
        setError(resultado.error);
      }
    });
  }

  return (
    <Stack spacing={2.5}>
      {error && <Alert severity="error">{error}</Alert>}

      {ejerciciosHuerfanos > 0 && !guardado && !regenerada && (
        <Alert severity="warning">
          Tu rutina actual tiene {ejerciciosHuerfanos}{" "}
          {ejerciciosHuerfanos === 1 ? "ejercicio que usa" : "ejercicios que usan"}{" "}
          equipamiento que ya no tienes marcado. Conviene generarla de nuevo.
        </Alert>
      )}

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Marca todo lo que tengas hoy. Si conseguiste algo nuevo, agregalo
              aqui y vuelve a generar tu rutina para que lo aproveche.
            </Typography>

            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {catalogo.map((equipo) => {
                const activo = seleccion.includes(equipo.id);
                return (
                  <Chip
                    key={equipo.id}
                    label={equipo.name}
                    onClick={() => alternar(equipo.id)}
                    color={activo ? "primary" : "default"}
                    variant={activo ? "filled" : "outlined"}
                    sx={{ height: 40, fontSize: "0.95rem" }}
                  />
                );
              })}
            </Box>

            <Typography variant="caption" color="text.secondary">
              {seleccion.length}{" "}
              {seleccion.length === 1 ? "seleccionado" : "seleccionados"}
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <ReconocerEquipo onDetectado={agregar} />

      {guardado && (
        <Alert
          severity="success"
          action={
            tieneRutina ? (
              <Button color="inherit" size="small" onClick={regenerar} disabled={pendiente}>
                Generar rutina
              </Button>
            ) : undefined
          }
        >
          Equipamiento guardado.{" "}
          {tieneRutina
            ? "Genera tu rutina de nuevo para que use lo nuevo."
            : "Ya puedes generar tu rutina."}
        </Alert>
      )}

      {regenerada && (
        <Alert severity="success">
          Rutina generada con tu equipamiento actualizado.
        </Alert>
      )}

      <Button
        variant="contained"
        onClick={guardar}
        disabled={pendiente || seleccion.length === 0 || (!cambio && guardado)}
        fullWidth
      >
        {pendiente ? "Guardando..." : "Guardar equipamiento"}
      </Button>

      <Button
        variant="outlined"
        onClick={() => router.push("/perfil")}
        disabled={pendiente}
        fullWidth
      >
        Volver a mi perfil
      </Button>
    </Stack>
  );
}
