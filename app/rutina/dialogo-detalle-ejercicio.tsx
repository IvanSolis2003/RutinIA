"use client";

import Image from "next/image";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export type DetalleEjercicio = {
  nombre: string;
  grupo: string;
  imagen: string | null;
  descripcion: string | null;
  objetivo?: string;
};

type Props = {
  abierto: boolean;
  onCerrar: () => void;
  ejercicio: DetalleEjercicio | null;
};

export default function DialogoDetalleEjercicio({ abierto, onCerrar, ejercicio }: Props) {
  if (!ejercicio) return null;

  return (
    <Dialog open={abierto} onClose={onCerrar} fullWidth maxWidth="sm" scroll="paper">
      <DialogTitle sx={{ pr: 6 }}>
        <Typography variant="h2" sx={{ fontSize: "1.25rem", fontWeight: 700 }}>
          {ejercicio.nombre}
        </Typography>
        <IconButton
          aria-label="cerrar"
          onClick={onCerrar}
          sx={{
            position: "absolute",
            right: 12,
            top: 12,
            color: "text.secondary",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
            <Chip label={ejercicio.grupo} size="small" variant="outlined" />
            {ejercicio.objetivo && (
              <Chip
                label={ejercicio.objetivo}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
          </Stack>

          {ejercicio.imagen ? (
            <Box
              sx={{
                position: "relative",
                width: "100%",
                height: { xs: 260, sm: 340 },
                borderRadius: 2,
                overflow: "hidden",
                bgcolor: "#FFFFFF",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Image
                src={ejercicio.imagen}
                alt={ejercicio.nombre}
                fill
                sizes="(max-width: 600px) 100vw, 550px"
                style={{ objectFit: "contain" }}
                priority
              />
            </Box>
          ) : (
            <Box
              sx={{
                width: "100%",
                py: 5,
                textAlign: "center",
                bgcolor: "background.default",
                borderRadius: 2,
                border: "1px dashed",
                borderColor: "divider",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Sin ilustración disponible
              </Typography>
            </Box>
          )}

          <Stack spacing={1}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Instrucciones y técnica correcta
            </Typography>
            {ejercicio.descripcion ? (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  whiteSpace: "pre-line",
                  lineHeight: 1.6,
                }}
              >
                {ejercicio.descripcion}
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
                Sin descripción técnica registrada para este ejercicio.
              </Typography>
            )}
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onCerrar} variant="contained" fullWidth>
          Entendido
        </Button>
      </DialogActions>
    </Dialog>
  );
}
