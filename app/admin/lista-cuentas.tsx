"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { aprobarCuenta, eliminarCuenta, revocarCuenta } from "./acciones";

export type Cuenta = {
  id: string;
  email: string;
  nombre: string | null;
  estado: "sin-verificar" | "esperando-aprobacion" | "lista";
  esAdmin: boolean;
  desde: string;
};

const ETIQUETA: Record<Cuenta["estado"], { texto: string; color: "default" | "warning" | "success" }> = {
  "sin-verificar": { texto: "sin confirmar", color: "default" },
  "esperando-aprobacion": { texto: "espera aprobacion", color: "warning" },
  lista: { texto: "habilitada", color: "success" },
};

export default function ListaCuentas({ cuentas }: { cuentas: Cuenta[] }) {
  const router = useRouter();
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();
  const [porEliminar, setPorEliminar] = useState<Cuenta | null>(null);

  function actuar(accion: "aprobar" | "revocar", id: string) {
    setAviso(null);
    setError(null);
    iniciarTransicion(async () => {
      const r = accion === "aprobar" ? await aprobarCuenta(id) : await revocarCuenta(id);
      if (r.ok) {
        setAviso(r.aviso);
        router.refresh();
      } else {
        setError(r.error);
      }
    });
  }

  function confirmarEliminar(id: string) {
    setPorEliminar(null);
    setAviso(null);
    setError(null);
    iniciarTransicion(async () => {
      const r = await eliminarCuenta(id);
      if (r.ok) {
        setAviso(r.aviso);
        router.refresh();
      } else {
        setError(r.error);
      }
    });
  }

  const esperando = cuentas.filter((c) => c.estado === "esperando-aprobacion");

  return (
    <Stack spacing={2}>
      {aviso && <Alert severity="success" onClose={() => setAviso(null)}>{aviso}</Alert>}
      {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}

      {esperando.length > 0 && (
        <Alert severity="info">
          {esperando.length === 1
            ? "Hay 1 cuenta esperando que la habilites."
            : `Hay ${esperando.length} cuentas esperando que las habilites.`}
        </Alert>
      )}

      {cuentas.map((cuenta) => (
        <Card key={cuenta.id}>
          <CardContent>
            <Stack spacing={1.5}>
              <Stack spacing={0.5}>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.5 }}>
                  <Typography variant="subtitle2" sx={{ wordBreak: "break-all" }}>
                    {cuenta.email}
                  </Typography>
                  {cuenta.esAdmin && <Chip label="admin" size="small" color="primary" />}
                </Stack>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.5 }}>
                  <Chip
                    label={ETIQUETA[cuenta.estado].texto}
                    size="small"
                    color={ETIQUETA[cuenta.estado].color}
                    variant={cuenta.estado === "lista" ? "filled" : "outlined"}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {cuenta.nombre ? `${cuenta.nombre} · ` : ""}desde {cuenta.desde}
                  </Typography>
                </Stack>
              </Stack>

              {!cuenta.esAdmin && (
                <Stack direction="row" spacing={1}>
                  {cuenta.estado === "esperando-aprobacion" && (
                    <Button
                      variant="contained"
                      size="small"
                      disabled={pendiente}
                      onClick={() => actuar("aprobar", cuenta.id)}
                    >
                      Habilitar
                    </Button>
                  )}
                  {cuenta.estado === "lista" && (
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      disabled={pendiente}
                      onClick={() => actuar("revocar", cuenta.id)}
                    >
                      Quitar acceso
                    </Button>
                  )}
                  {cuenta.estado === "sin-verificar" && (
                    <Typography variant="caption" color="text.secondary">
                      Todavia no confirmo su correo. No se puede habilitar hasta que lo haga.
                    </Typography>
                  )}
                  <Button
                    variant="text"
                    color="error"
                    size="small"
                    disabled={pendiente}
                    onClick={() => setPorEliminar(cuenta)}
                    sx={{ ml: "auto" }}
                  >
                    Eliminar
                  </Button>
                </Stack>
              )}
            </Stack>
          </CardContent>
        </Card>
      ))}

      <Dialog open={porEliminar !== null} onClose={() => setPorEliminar(null)}>
        {porEliminar && (
          <>
            <DialogTitle>¿Eliminar esta cuenta?</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Se borra <strong>{porEliminar.email}</strong> por completo: sus datos,
                su equipamiento, sus rutinas, su historial, sus fotos de progreso y sus
                conversaciones. Esto no se puede deshacer.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setPorEliminar(null)}>Cancelar</Button>
              <Button
                color="error"
                variant="contained"
                onClick={() => confirmarEliminar(porEliminar.id)}
              >
                Si, eliminar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Stack>
  );
}
