"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { AZUL_ELECTRICO } from "@/lib/colores";

export type Punto = { etiqueta: string; valor: number };

type Props = {
  titulo: string;
  subtitulo?: string;
  puntos: Punto[];
  unidad: string;
};

const ANCHO = 320;
const ALTO = 110;
const BANDA_X = 18;
const PAD_IZQ = 34;
const PAD_DER = 10;
const PAD_ARR = 12;

function ticksLimpios(min: number, max: number): number[] {
  if (min === max) return [min];
  const rango = max - min;
  const paso = Math.pow(10, Math.floor(Math.log10(rango))) / 2;
  const desde = Math.floor(min / paso) * paso;
  const hasta = Math.ceil(max / paso) * paso;
  const salida: number[] = [];
  for (let v = desde; v <= hasta + paso / 2; v += paso) salida.push(Number(v.toFixed(2)));
  return salida.length > 4 ? [salida[0], salida[Math.floor(salida.length / 2)], salida[salida.length - 1]] : salida;
}

export default function GraficoLinea({ titulo, subtitulo, puntos, unidad }: Props) {
  const [activo, setActivo] = useState<number | null>(null);
  const [verTabla, setVerTabla] = useState(false);

  if (puntos.length === 0) return null;

  const valores = puntos.map((p) => p.valor);
  const ticks = ticksLimpios(Math.min(...valores), Math.max(...valores));
  const minY = Math.min(...ticks);
  const maxY = Math.max(...ticks);
  const rango = maxY - minY || 1;

  const x = (i: number) =>
    puntos.length === 1
      ? PAD_IZQ + (ANCHO - PAD_IZQ - PAD_DER) / 2
      : PAD_IZQ + (i / (puntos.length - 1)) * (ANCHO - PAD_IZQ - PAD_DER);
  const y = (v: number) => PAD_ARR + (1 - (v - minY) / rango) * (ALTO - PAD_ARR);

  const linea = puntos.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.valor)}`).join(" ");
  const area = `${linea} L${x(puntos.length - 1)},${ALTO} L${x(0)},${ALTO} Z`;
  const ultimo = puntos.length - 1;
  const mostrado = activo ?? ultimo;

  return (
    <Stack spacing={1}>
      <Stack spacing={0.25}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {titulo}
        </Typography>
        {subtitulo && (
          <Typography variant="caption" color="text.secondary">
            {subtitulo}
          </Typography>
        )}
      </Stack>

      <Box sx={{ position: "relative" }}>
        <Box
          component="svg"
          viewBox={`0 0 ${ANCHO} ${ALTO + BANDA_X}`}
          role="img"
          aria-label={`${titulo}: de ${puntos[0].valor} a ${puntos[ultimo].valor} ${unidad}`}
          sx={{ width: "100%", height: "auto", display: "block", touchAction: "none" }}
          onPointerMove={(e) => {
            const caja = e.currentTarget.getBoundingClientRect();
            const rel = ((e.clientX - caja.left) / caja.width) * ANCHO;
            let cerca = 0;
            let mejor = Infinity;
            puntos.forEach((_, i) => {
              const d = Math.abs(x(i) - rel);
              if (d < mejor) { mejor = d; cerca = i; }
            });
            setActivo(cerca);
          }}
          onPointerLeave={() => setActivo(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD_IZQ} x2={ANCHO - PAD_DER} y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} />
              <text x={PAD_IZQ - 6} y={y(t) + 3.5} textAnchor="end" fontSize={9} fill="currentColor" fillOpacity={0.55} style={{ fontVariantNumeric: "tabular-nums" }}>
                {t}
              </text>
            </g>
          ))}

          <path d={area} fill={AZUL_ELECTRICO} fillOpacity={0.1} />
          <path d={linea} fill="none" stroke={AZUL_ELECTRICO} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

          {activo !== null && (
            <line x1={x(activo)} x2={x(activo)} y1={PAD_ARR} y2={ALTO} stroke="currentColor" strokeOpacity={0.25} strokeWidth={1} />
          )}

          {puntos.length <= 12 &&
            puntos.map((p, i) => (
              <circle key={i} cx={x(i)} cy={y(p.valor)} r={4} fill={AZUL_ELECTRICO} stroke="var(--fondo-grafico)" strokeWidth={2} />
            ))}

          <circle cx={x(mostrado)} cy={y(puntos[mostrado].valor)} r={5} fill={AZUL_ELECTRICO} stroke="var(--fondo-grafico)" strokeWidth={2} />

          <text x={PAD_IZQ} y={ALTO + 13} fontSize={9} fill="currentColor" fillOpacity={0.55}>
            {puntos[0].etiqueta}
          </text>
          {puntos.length > 1 && (
            <text x={ANCHO - PAD_DER} y={ALTO + 13} textAnchor="end" fontSize={9} fill="currentColor" fillOpacity={0.55}>
              {puntos[ultimo].etiqueta}
            </text>
          )}
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
          {activo !== null ? puntos[activo].etiqueta : "Ultimo"}:{" "}
          <Box component="span" sx={{ fontWeight: 700, color: "text.primary" }}>
            {puntos[mostrado].valor} {unidad}
          </Box>
        </Typography>
      </Box>

      <Link component="button" type="button" variant="caption" underline="hover" onClick={() => setVerTabla((v) => !v)} sx={{ alignSelf: "flex-start" }}>
        {verTabla ? "Ocultar los datos" : "Ver los datos"}
      </Link>

      <Collapse in={verTabla}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell align="right">{unidad}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {puntos.map((p, i) => (
              <TableRow key={i}>
                <TableCell>{p.etiqueta}</TableCell>
                <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {p.valor}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Collapse>
    </Stack>
  );
}
