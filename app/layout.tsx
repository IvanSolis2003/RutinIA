import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { theme } from "./theme";
import { AZUL_ELECTRICO } from "@/lib/colores";
import RegistrarServiceWorker from "./registrar-sw";
import EstadoConexion from "./estado-conexion";
import Navegacion from "./navegacion";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RutinIA",
  description:
    "Rutinas de entrenamiento personalizadas segun tus objetivos y el equipamiento que tengas a mano.",
  applicationName: "RutinIA",
  appleWebApp: {
    capable: true,
    title: "RutinIA",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: AZUL_ELECTRICO,
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <AppRouterCacheProvider options={{ key: "mui" }}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <EstadoConexion />
            <div style={{ paddingBottom: "calc(64px + env(safe-area-inset-bottom))" }}>
              {children}
            </div>
            <Navegacion />
            <RegistrarServiceWorker />
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
