"use client";

import { createTheme } from "@mui/material/styles";
import {
  AZUL_ELECTRICO,
  AZUL_ELECTRICO_CLARO,
  AZUL_ELECTRICO_OSCURO,
  AZUL_TEXTO,
  SOMBRA_TARJETA,
  VERDE_LOGRO,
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
    success: {
      main: VERDE_LOGRO,
      contrastText: "#FFFFFF",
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
    h1: { fontSize: "1.875rem", fontWeight: 750, letterSpacing: "-0.025em", lineHeight: 1.15 },
    h2: { fontSize: "1.25rem", fontWeight: 700, letterSpacing: "-0.012em", lineHeight: 1.3 },
    h3: { fontSize: "1.0625rem", fontWeight: 650, letterSpacing: "-0.006em" },
    subtitle1: { fontSize: "1rem", fontWeight: 650 },
    subtitle2: { fontSize: "0.9375rem", fontWeight: 650 },
    caption: { letterSpacing: "0.01em" },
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
          "&.MuiButton-outlined, &.MuiButton-text": {
            color: AZUL_TEXTO,
          },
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
          border: "1px solid transparent",
          boxShadow: SOMBRA_TARJETA,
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
