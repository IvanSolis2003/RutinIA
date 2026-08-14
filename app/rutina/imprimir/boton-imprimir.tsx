"use client";

import Button from "@mui/material/Button";

export default function BotonImprimir() {
  return (
    <Button variant="contained" fullWidth onClick={() => window.print()}>
      Guardar como PDF
    </Button>
  );
}
