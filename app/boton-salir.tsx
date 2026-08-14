"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Button from "@mui/material/Button";
import { salir } from "./entrar/acciones";

export default function BotonSalir() {
  const router = useRouter();
  const [pendiente, iniciarTransicion] = useTransition();

  function cerrar() {
    iniciarTransicion(async () => {
      await salir();
      router.push("/entrar");
      router.refresh();
    });
  }

  return (
    <Button color="inherit" onClick={cerrar} disabled={pendiente} fullWidth>
      {pendiente ? "Saliendo..." : "Cerrar sesion"}
    </Button>
  );
}
