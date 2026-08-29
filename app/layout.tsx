import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { theme } from "./theme";
import { AZUL_ELECTRICO } from "@/lib/colores";
import RegistrarServiceWorker from "./registrar-sw";
import EstadoConexion from "./estado-conexion";
import Marco from "./marco";
import FondoAnimado from "./fondo-animado";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const userId = await obtenerUsuarioId();
  const yo = userId
    ? await prisma.user.findUnique({ where: { id: userId }, select: { esAdmin: true } })
    : null;

  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <AppRouterCacheProvider options={{ key: "mui" }}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <FondoAnimado />
            <EstadoConexion />
            {/* El fondo va fijo en z-index 0, asi que el contenido necesita su
                propio contexto por encima o quedaria tapado. */}
            <div style={{ position: "relative", zIndex: 1 }}>
              <Marco autenticado={userId !== null} esAdmin={yo?.esAdmin ?? false}>
                {children}
              </Marco>
            </div>
            <RegistrarServiceWorker />
            <Script
              src="https://iasm-pulse.vercel.app/track.js"
              data-site="rutinia.iasmtech.com"
              strategy="afterInteractive"
            />
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
