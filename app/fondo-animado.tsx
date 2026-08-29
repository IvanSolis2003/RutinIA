"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { AZUL_ELECTRICO, AZUL_ELECTRICO_CLARO, GRIS_CLARO } from "@/lib/colores";

const SIN_FONDO = ["/rutina/imprimir"];

const CURVAS = 5;
const CUADROS_POR_SEGUNDO = 30;

// Curvas que suben de izquierda a derecha, como las del progreso. Bajas de
// opacidad a proposito: van detras del contenido, no compiten con el.
const OPACIDAD_LINEA = 0.16;
const OPACIDAD_BRILLO = 0.18;
const OPACIDAD_RELLENO = 0.05;

function conAlfa(hex: string, alfa: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alfa})`;
}

export default function FondoAnimado() {
  const lienzo = useRef<HTMLCanvasElement | null>(null);
  const ruta = usePathname();
  const oculto = SIN_FONDO.some((r) => ruta.startsWith(r));

  // `ruta` va en las dependencias a proposito: al navegar entre pantallas el
  // canvas se vuelve a montar, y sin esto el efecto no corria de nuevo y el
  // fondo quedaba en blanco.
  useEffect(() => {
    if (oculto) return;

    const canvas = lienzo.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ancho = 0;
    let alto = 0;
    let animacion = 0;
    let ultimo = 0;

    function medir() {
      const escala = Math.min(window.devicePixelRatio || 1, 2);
      ancho = window.innerWidth;
      alto = window.innerHeight;
      canvas!.width = Math.floor(ancho * escala);
      canvas!.height = Math.floor(alto * escala);
      canvas!.style.width = `${ancho}px`;
      canvas!.style.height = `${alto}px`;
      ctx!.setTransform(escala, 0, 0, escala, 0, 0);
    }

    function dibujar(tiempo: number) {
      ctx!.clearRect(0, 0, ancho, alto);

      // Un halo suave arriba a la derecha, como el que deja una pantalla
      // encendida. Da profundidad sin ensuciar el gris.
      const cx = ancho * (0.78 + Math.sin(tiempo / 17000) * 0.06);
      const cy = alto * (0.12 + Math.cos(tiempo / 23000) * 0.05);
      const radio = Math.max(ancho, alto) * 0.55;

      const halo = ctx!.createRadialGradient(cx, cy, 0, cx, cy, radio);
      halo.addColorStop(0, conAlfa(AZUL_ELECTRICO_CLARO, OPACIDAD_BRILLO));
      halo.addColorStop(1, conAlfa(GRIS_CLARO, 0));
      ctx!.fillStyle = halo;
      ctx!.fillRect(0, 0, ancho, alto);

      // Un segundo halo abajo a la izquierda, mas frio, para que el gris no
      // quede plano en pantallas anchas.
      const bx = ancho * (0.16 + Math.cos(tiempo / 29000) * 0.07);
      const by = alto * (0.86 + Math.sin(tiempo / 31000) * 0.05);

      const halo2 = ctx!.createRadialGradient(bx, by, 0, bx, by, radio * 0.75);
      halo2.addColorStop(0, conAlfa(AZUL_ELECTRICO, OPACIDAD_BRILLO * 0.5));
      halo2.addColorStop(1, conAlfa(GRIS_CLARO, 0));
      ctx!.fillStyle = halo2;
      ctx!.fillRect(0, 0, ancho, alto);

      ctx!.lineCap = "round";

      for (let i = 0; i < CURVAS; i++) {
        const avance = i / CURVAS;

        // Cada curva arranca mas abajo y sube mas suave que la anterior.
        const base = alto * (0.52 + avance * 0.16);
        const subida = alto * (0.1 + avance * 0.06);
        const amplitud = alto * (0.028 + avance * 0.016);
        const frecuencia = 1.1 + avance * 0.7;
        const desfase = tiempo / (26000 + i * 5200) + i * 1.4;

        const puntos: [number, number][] = [];

        for (let x = 0; x <= ancho; x += 6) {
          const t = x / ancho;
          const y =
            base -
            t * subida +
            Math.sin(t * Math.PI * frecuencia + desfase) * amplitud +
            Math.sin(t * Math.PI * frecuencia * 2.3 + desfase * 1.7) * amplitud * 0.35;

          puntos.push([x, y]);
        }

        // Un relleno tenue bajo cada curva, como el area de los graficos de
        // progreso. Se desvanece hacia abajo: si llegara al borde, las cinco
        // areas se sumarian y el pie de la pantalla quedaria azul.
        const desvanece = ctx!.createLinearGradient(0, base - subida, 0, base + alto * 0.22);
        desvanece.addColorStop(0, conAlfa(AZUL_ELECTRICO, OPACIDAD_RELLENO * (1 - avance * 0.5)));
        desvanece.addColorStop(1, conAlfa(AZUL_ELECTRICO, 0));

        ctx!.beginPath();
        ctx!.moveTo(0, alto);
        for (const [x, y] of puntos) ctx!.lineTo(x, y);
        ctx!.lineTo(ancho, alto);
        ctx!.closePath();
        ctx!.fillStyle = desvanece;
        ctx!.fill();

        ctx!.beginPath();
        for (let i = 0; i < puntos.length; i++) {
          const [x, y] = puntos[i];
          if (i === 0) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.strokeStyle = conAlfa(AZUL_ELECTRICO, OPACIDAD_LINEA * (1 - avance * 0.4));
        ctx!.lineWidth = 1.8 - avance * 0.6;
        ctx!.stroke();
      }
    }

    function cuadro(ahora: number) {
      animacion = requestAnimationFrame(cuadro);

      if (ahora - ultimo < 1000 / CUADROS_POR_SEGUNDO) return;
      ultimo = ahora;

      dibujar(ahora);
    }

    function arrancar() {
      cancelAnimationFrame(animacion);
      if (!quieto && !document.hidden) animacion = requestAnimationFrame(cuadro);
    }

    function alRedimensionar() {
      medir();
      dibujar(quieto ? 0 : performance.now());
    }

    medir();
    dibujar(0);
    arrancar();

    window.addEventListener("resize", alRedimensionar);
    document.addEventListener("visibilitychange", arrancar);

    return () => {
      cancelAnimationFrame(animacion);
      window.removeEventListener("resize", alRedimensionar);
      document.removeEventListener("visibilitychange", arrancar);
    };
  }, [oculto, ruta]);

  if (oculto) return null;

  return (
    <canvas
      ref={lienzo}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        width: "100%",
        height: "100%",
      }}
    />
  );
}
