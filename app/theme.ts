"use client";

import { createTheme } from "@mui/material/styles";
import {
  AZUL_ELECTRICO,
  AZUL_ELECTRICO_CLARO,
  AZUL_ELECTRICO_OSCURO,
  GRIS_BORDE,
  GRIS_CLARO,
  TEXTO_PRINCIPAL,
  TEXTO_SECUNDARIO,
} from "@/lib/colores";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: AZUL_ELECTRICO,
      light: AZUL_ELECTRICO_CLARO,
      dark: AZUL_ELECTRICO_OSCURO,
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#00BFA5",
    },
    background: {
      default: GRIS_CLARO,
      paper: "#FFFFFF",
    },
    text: {
      primary: TEXTO_PRINCIPAL,
      secondary: TEXTO_SECUNDARIO,
    },
  },
  typography: {
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
    h1: { fontSize: "2rem", fontWeight: 700 },
    h2: { fontSize: "1.5rem", fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      defaultProps: {
        size: "large",
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 48,
          paddingInline: 24,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          border: `1px solid ${GRIS_BORDE}`,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        fullWidth: true,
        size: "medium",
      },
    },
  },
});
