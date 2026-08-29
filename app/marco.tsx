"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import MuiLink from "@mui/material/Link";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { salir } from "./entrar/acciones";
import { generarRutina } from "./rutina/acciones";
import Alert from "@mui/material/Alert";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

export const ANCHO_MENU = 264;
const SIN_MARCO = ["/entrar", "/rutina/imprimir"];

const trazo = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const Icono = ({ children }: { children: React.ReactNode }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <g {...trazo}>{children}</g>
  </svg>
);

type Destino = {
  href: string;
  etiqueta: string;
  icono: React.ReactNode;
  coincide: (r: string) => boolean;
};

const PRINCIPALES: Destino[] = [
  {
    href: "/rutina",
    etiqueta: "Mi rutina",
    coincide: (r) => r === "/" || (r.startsWith("/rutina") && r !== "/rutina/imprimir"),
    icono: <Icono><path d="M6.5 9v6M17.5 9v6M6.5 12h11" /><rect x="2.5" y="8" width="4" height="8" rx="1.5" /><rect x="17.5" y="8" width="4" height="8" rx="1.5" /></Icono>,
  },
  {
    href: "/progreso",
    etiqueta: "Mi progreso",
    coincide: (r) => r.startsWith("/progreso"),
    icono: <Icono><path d="M3 19V5M3 19h18" /><path d="M7 15l4-5 3.5 3L21 6" /></Icono>,
  },
  {
    href: "/asistente",
    etiqueta: "Asistente",
    coincide: (r) => r.startsWith("/asistente"),
    icono: <Icono><path d="M20 12a8 8 0 1 1-3.2-6.4" /><path d="M4.6 17.2 3.5 20.5l3.3-1.1" /><path d="M9 11h6M9 14h4" /></Icono>,
  },
];

const SECUNDARIOS: Destino[] = [
  {
    href: "/perfil",
    etiqueta: "Mi perfil",
    coincide: (r) => r === "/perfil" || r.startsWith("/onboarding"),
    icono: <Icono><circle cx="12" cy="8.5" r="3.5" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></Icono>,
  },
  {
    href: "/perfil/equipamiento",
    etiqueta: "Mi equipamiento",
    coincide: (r) => r.startsWith("/perfil/equipamiento"),
    icono: <Icono><rect x="3" y="9" width="18" height="7" rx="2" /><path d="M7 9V7M17 9V7M12 12h.01" /></Icono>,
  },
];

function titulo(ruta: string): string {
  const todos = [...PRINCIPALES, ...SECUNDARIOS];
  const activo = todos.find((d) => d.coincide(ruta));
  return activo?.etiqueta ?? "RutinIA";
}

export default function Marco({
  children,
  esAdmin,
  autenticado,
}: {
  children: React.ReactNode;
  esAdmin?: boolean;
  autenticado?: boolean;
}) {
  const ruta = usePathname();
  const router = useRouter();
  const tema = useTheme();
  const anchoFijo = useMediaQuery(tema.breakpoints.up("md"));
  const [abierto, setAbierto] = useState(false);
  const [confirmar, setConfirmar] = useState<null | "normal" | "sin-equipo">(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciarTransicion] = useTransition();

  function generar(soloPesoCorporal: boolean) {
    setConfirmar(null);
    setAbierto(false);
    iniciarTransicion(async () => {
      const resultado = await generarRutina(soloPesoCorporal);
      setAviso(resultado.ok ? "Rutina nueva lista." : resultado.error);
      if (resultado.ok) { router.push("/rutina"); router.refresh(); }
    });
  }

  if (!autenticado) return <>{children}</>;
  if (SIN_MARCO.some((r) => ruta.startsWith(r))) return <>{children}</>;

  const enlace = (destino: Destino) => {
    const activo = destino.coincide(ruta);

    return (
      <ListItemButton
        key={destino.href}
        component={Link}
        href={destino.href}
        selected={activo}
        onClick={() => setAbierto(false)}
        aria-current={activo ? "page" : undefined}
        sx={{
          borderRadius: 2,
          mx: 1,
          mb: 0.5,
          minHeight: 46,
          color: activo ? "primary.main" : "text.primary",
          "&.Mui-selected": { bgcolor: "action.selected" },
        }}
      >
        <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>{destino.icono}</ListItemIcon>
        <ListItemText
          primary={destino.etiqueta}
          slotProps={{ primary: { sx: { fontWeight: activo ? 700 : 500, fontSize: "0.95rem" } } }}
        />
      </ListItemButton>
    );
  };

  const contenido = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={{ px: 2.5, py: 2.5 }}>
        <Typography variant="h2" sx={{ fontSize: "1.35rem" }}>
          RutinIA
        </Typography>
      </Box>

      <List sx={{ px: 0 }}>{PRINCIPALES.map(enlace)}</List>

      <Divider sx={{ my: 1, mx: 2 }} />

      <List sx={{ px: 0 }}>{SECUNDARIOS.map(enlace)}</List>
      {esAdmin &&
        enlace({
          href: "/admin",
          etiqueta: "Cuentas",
          coincide: (r) => r.startsWith("/admin"),
          icono: <Icono><circle cx="9" cy="8" r="3.2" /><path d="M3 19a6 6 0 0 1 12 0" /><path d="M17 11h4M19 9v4" /></Icono>,
        })}

      <Divider sx={{ my: 1, mx: 2 }} />

      <List sx={{ px: 0 }}>
        {enlace({
          href: "/rutina/imprimir",
          etiqueta: "Exportar a PDF",
          coincide: () => false,
          icono: <Icono><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><path d="M7 3h10v6H7zM7 15h10v6H7z" /></Icono>,
        })}
        <ListItemButton onClick={() => setConfirmar("normal")} disabled={pendiente} sx={{ borderRadius: 2, mx: 1, mb: 0.5, minHeight: 46 }}>
          <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
            <Icono><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 4v5h-5" /></Icono>
          </ListItemIcon>
          <ListItemText primary="Volver a generar" slotProps={{ primary: { sx: { fontSize: "0.95rem" } } }} />
        </ListItemButton>
        <ListItemButton onClick={() => setConfirmar("sin-equipo")} disabled={pendiente} sx={{ borderRadius: 2, mx: 1, mb: 0.5, minHeight: 46 }}>
          <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
            <Icono><path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4" /></Icono>
          </ListItemIcon>
          <ListItemText primary="Rutina sin equipo" slotProps={{ primary: { sx: { fontSize: "0.95rem" } } }} />
        </ListItemButton>
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Box sx={{ px: 2, pb: 2 }}>
        <ListItemButton
          onClick={async () => {
            setAbierto(false);
            await salir();
            router.push("/entrar");
            router.refresh();
          }}
          sx={{ borderRadius: 2, minHeight: 44, color: "text.secondary" }}
        >
          <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
            <Icono><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l-5-5 5-5M5 12h11" /></Icono>
          </ListItemIcon>
          <ListItemText primary="Cerrar sesion" slotProps={{ primary: { sx: { fontSize: "0.9rem" } } }} />
        </ListItemButton>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
            pt: 1.5,
            pb: 1,
          }}
        >
          <Box sx={{ opacity: 0.8 }}>
            <Image src="/logo-iasmtech.png" alt="iasmtech" width={640} height={280} style={{ width: 108, height: "auto" }} />
          </Box>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ textAlign: "center", fontSize: "0.72rem", px: 1 }}
          >
            Desarrollado con{" "}
            <Box component="span" aria-label="amor" role="img" sx={{ color: "#E0245E" }}>
              ❤️
            </Box>{" "}
            por{" "}
            <MuiLink
              href="https://iasmtech.com"
              target="_blank"
              rel="noopener noreferrer"
              color="inherit"
            >
              iasmtech.com
            </MuiLink>
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100dvh" }}>
      {!anchoFijo && (
        <AppBar
          position="fixed"
          elevation={0}
          color="inherit"
          sx={{ borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Toolbar sx={{ minHeight: 56 }}>
            <IconButton edge="start" onClick={() => setAbierto(true)} aria-label="Abrir el menu" sx={{ mr: 1.5 }}>
              <Icono>
                <path d="M4 7h16M4 12h16M4 17h16" />
              </Icono>
            </IconButton>
            <Typography variant="h2" sx={{ fontSize: "1.1rem" }}>
              {titulo(ruta)}
            </Typography>
          </Toolbar>
        </AppBar>
      )}

      <Box component="nav" sx={{ width: { md: ANCHO_MENU }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={anchoFijo ? "permanent" : "temporary"}
          open={anchoFijo ? true : abierto}
          onClose={() => setAbierto(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": {
              width: ANCHO_MENU,
              boxSizing: "border-box",
              borderRight: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
            },
          }}
        >
          {contenido}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
        {!anchoFijo && <Toolbar sx={{ minHeight: 56 }} />}
        {children}
      </Box>

      <Dialog open={confirmar !== null} onClose={() => setConfirmar(null)}>
        <DialogTitle>
          {confirmar === "sin-equipo" ? "¿Generar una rutina sin equipo?" : "¿Volver a generar tu rutina?"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirmar === "sin-equipo"
              ? "Se arma una rutina solo con peso corporal y reemplaza la que tienes activa. Los entrenamientos que ya registraste no se pierden."
              : "Se sortean ejercicios nuevos con tu equipamiento y se reemplaza tu rutina activa. Los entrenamientos que ya registraste no se pierden."}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmar(null)}>Cancelar</Button>
          <Button variant="contained" onClick={() => generar(confirmar === "sin-equipo")}>
            Generar
          </Button>
        </DialogActions>
      </Dialog>

      {aviso && (
        <Alert
          severity={aviso.startsWith("Rutina nueva") ? "success" : "error"}
          onClose={() => setAviso(null)}
          sx={{ position: "fixed", left: 16, right: 16, bottom: 16, zIndex: (t) => t.zIndex.snackbar }}
        >
          {aviso}
        </Alert>
      )}
    </Box>
  );
}
