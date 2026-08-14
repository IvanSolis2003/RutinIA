"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function EstadoConexion() {
  const [sinConexion, setSinConexion] = useState(false);

  useEffect(() => {
    const actualizar = () => setSinConexion(!navigator.onLine);

    actualizar();
    window.addEventListener("online", actualizar);
    window.addEventListener("offline", actualizar);

    return () => {
      window.removeEventListener("online", actualizar);
      window.removeEventListener("offline", actualizar);
    };
  }, []);

  if (!sinConexion) return null;

  return (
    <Box
      role="status"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: (tema) => tema.zIndex.appBar,
        bgcolor: "warning.main",
        color: "warning.contrastText",
        px: 2,
        py: 1,
        textAlign: "center",
      }}
    >
      <Typography variant="caption" sx={{ fontWeight: 600 }}>
        Sin conexion. Estas viendo la ultima version guardada de tu rutina.
      </Typography>
    </Box>
  );
}
