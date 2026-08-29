"use client";

import { createTheme } from "@mui/material/styles";
import {
  AZUL_ELECTRICO,
  AZUL_ELECTRICO_CLARO,
  AZUL_ELECTRICO_OSCURO,
  AZUL_TEXTO,
  AZUL_TINTE,
  SOMBRA_BERRY,
  VERDE_LOGRO,
  GRIS_CLARO,
  GRIS_50,
  GRIS_200,
  GRIS_300,
  GRIS_500,
  GRIS_700,
  GRIS_900,
} from "@/lib/colores";

// Estructura visual tomada de Berry (codedthemes): tarjetas planas con borde
// fino, campos con fondo tenue, radio de 8 y escala tipografica compacta.
// Los colores siguen siendo los de RutinIA.
//
// Dos cosas de Berry no se copian a proposito, porque esta app se usa
// entrenando y con una mano: los botones mantienen 48 px de alto en vez de
// encoger, y el texto de los controles no va en 'capitalize', que en espanol
// deja titulos como "Volver A Generar".
const RADIO = 8;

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
      primary: GRIS_900,
      secondary: GRIS_500,
    },
    divider: GRIS_200,
    grey: {
      50: GRIS_50,
      200: GRIS_200,
      300: GRIS_300,
      500: GRIS_500,
      700: GRIS_700,
      900: GRIS_900,
    },
  },
  typography: {
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
    h1: { fontSize: "2.125rem", fontWeight: 700, color: GRIS_900, letterSpacing: "-0.02em", lineHeight: 1.2 },
    h2: { fontSize: "1.5rem", fontWeight: 700, color: GRIS_900, letterSpacing: "-0.012em", lineHeight: 1.3 },
    h3: { fontSize: "1.25rem", fontWeight: 600, color: GRIS_900 },
    h4: { fontSize: "1rem", fontWeight: 600, color: GRIS_900 },
    h5: { fontSize: "0.875rem", fontWeight: 500, color: GRIS_900 },
    h6: { fontSize: "0.75rem", fontWeight: 500, color: GRIS_900 },
    subtitle1: { fontSize: "0.875rem", fontWeight: 500, color: GRIS_900 },
    subtitle2: { fontSize: "0.75rem", fontWeight: 400, color: GRIS_500 },
    body1: { fontSize: "0.9375rem", fontWeight: 400, lineHeight: 1.45 },
    body2: { fontSize: "0.875rem", fontWeight: 400, lineHeight: 1.5, color: GRIS_700 },
    caption: { fontSize: "0.75rem", fontWeight: 400, color: GRIS_500 },
    button: { textTransform: "none", fontWeight: 500 },
  },
  shape: {
    borderRadius: RADIO,
  },
  components: {
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: "none" },
        rounded: { borderRadius: RADIO },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: "1px solid",
          borderColor: GRIS_200,
          borderRadius: RADIO,
          boxShadow: SOMBRA_BERRY,
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: { padding: 24, color: GRIS_900 },
        title: { fontSize: "1.125rem", fontWeight: 600 },
      },
    },
    MuiCardContent: {
      styleOverrides: { root: { padding: 24, "&:last-child": { paddingBottom: 24 } } },
    },
    MuiCardActions: {
      styleOverrides: { root: { padding: 24 } },
    },
    MuiButton: {
      defaultProps: {
        size: "large",
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: RADIO,
          minHeight: 48,
          paddingInline: 22,
          "&.MuiButton-outlined, &.MuiButton-text": {
            color: AZUL_TEXTO,
          },
        },
        sizeSmall: { minHeight: 36, paddingInline: 14 },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: RADIO,
          paddingTop: 10,
          paddingBottom: 10,
          color: GRIS_700,
          "&.Mui-selected": {
            color: AZUL_ELECTRICO,
            backgroundColor: AZUL_TINTE,
            "&:hover": { backgroundColor: AZUL_TINTE },
            "& .MuiListItemIcon-root": { color: AZUL_ELECTRICO },
          },
          "&:hover": {
            backgroundColor: AZUL_TINTE,
            color: AZUL_ELECTRICO,
            "& .MuiListItemIcon-root": { color: AZUL_ELECTRICO },
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: { root: { color: GRIS_700, minWidth: 36 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: GRIS_50,
          borderRadius: RADIO,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: GRIS_300 },
        },
        input: {
          fontWeight: 500,
          borderRadius: RADIO,
        },
        notchedOutline: { borderRadius: RADIO },
      },
    },
    MuiTextField: {
      defaultProps: { fullWidth: true, size: "medium" },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 500 },
      },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: GRIS_200, opacity: 1 } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: RADIO } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { background: GRIS_700, borderRadius: 6 },
      },
    },
  },
});
