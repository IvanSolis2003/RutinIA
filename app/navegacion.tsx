"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

const OCULTA_EN = ["/entrar", "/rutina/imprimir"];

type Destino = {
  href: string;
  etiqueta: string;
  icono: React.ReactNode;
  coincide: (ruta: string) => boolean;
};

const trazo = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const DESTINOS: Destino[] = [
  {
    href: "/rutina",
    etiqueta: "Rutina",
    coincide: (r) => r === "/" || r.startsWith("/rutina"),
    icono: (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <g {...trazo}>
          <path d="M6.5 9v6M17.5 9v6M6.5 12h11" />
          <rect x="2.5" y="8" width="4" height="8" rx="1.5" />
          <rect x="17.5" y="8" width="4" height="8" rx="1.5" />
        </g>
      </svg>
    ),
  },
  {
    href: "/progreso",
    etiqueta: "Progreso",
    coincide: (r) => r.startsWith("/progreso"),
    icono: (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <g {...trazo}>
          <path d="M3 19V5M3 19h18" />
          <path d="M7 15l4-5 3.5 3L21 6" />
        </g>
      </svg>
    ),
  },
  {
    href: "/asistente",
    etiqueta: "Asistente",
    coincide: (r) => r.startsWith("/asistente"),
    icono: (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <g {...trazo}>
          <path d="M20 12a8 8 0 1 1-3.2-6.4" />
          <path d="M4.6 17.2 3.5 20.5l3.3-1.1" />
          <path d="M9 11h6M9 14h4" />
        </g>
      </svg>
    ),
  },
  {
    href: "/perfil",
    etiqueta: "Perfil",
    coincide: (r) => r.startsWith("/perfil") || r.startsWith("/onboarding"),
    icono: (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <g {...trazo}>
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </g>
      </svg>
    ),
  },
];

export default function Navegacion() {
  const ruta = usePathname();

  if (OCULTA_EN.some((r) => ruta.startsWith(r))) return null;

  return (
    <Paper
      component="nav"
      elevation={0}
      square
      sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (tema) => tema.zIndex.appBar,
        borderTop: "1px solid",
        borderColor: "divider",
        pb: "env(safe-area-inset-bottom)",
      }}
    >
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
        {DESTINOS.map((destino) => {
          const activo = destino.coincide(ruta);

          return (
            <Box
              key={destino.href}
              component={Link}
              href={destino.href}
              aria-current={activo ? "page" : undefined}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 0.25,
                py: 1,
                minHeight: 58,
                color: activo ? "primary.main" : "text.secondary",
                textDecoration: "none",
                transition: "color 120ms",
                "&:hover": { color: "primary.main" },
              }}
            >
              {destino.icono}
              <Typography
                variant="caption"
                sx={{ fontWeight: activo ? 700 : 500, fontSize: "0.7rem", lineHeight: 1 }}
              >
                {destino.etiqueta}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}
