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

export type Barra = { etiqueta: string; valor: number };

type Props = { titulo: string; subtitulo?: string; barras: Barra[]; unidad: string };

const ANCHO = 320;
const ALTO = 96;
const BANDA_X = 16;
const GROSOR_MAXIMO = 24;
const HUECO = 2;

export default function GraficoBarras({ titulo, subtitulo, barras, unidad }: Props) {
  const [activo, setActivo] = useState<number | null>(null);
  const [verTabla, setVerTabla] = useState(false);

  if (barras.length === 0) return null;

  const maximo = Math.max(...barras.map((b) => b.valor), 1);
  const banda = ANCHO / barras.length;
  const grosor = Math.min(GROSOR_MAXIMO, banda - HUECO * 2);
  const alturaDe = (v: number) => (v / maximo) * ALTO;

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

      <Box
        component="svg"
        viewBox={`0 0 ${ANCHO} ${ALTO + BANDA_X}`}
        role="img"
        aria-label={`${titulo} por semana`}
        sx={{ width: "100%", height: "auto", display: "block" }}
        onPointerLeave={() => setActivo(null)}
      >
        <line x1={0} x2={ANCHO} y1={ALTO} y2={ALTO} stroke="currentColor" strokeOpacity={0.15} strokeWidth={1} />

        {barras.map((b, i) => {
          const alto = alturaDe(b.valor);
          const cx = i * banda + banda / 2;
          const destacada = activo === i;

          return (
            <g key={i} onPointerEnter={() => setActivo(i)}>
              <rect x={i * banda} y={0} width={banda} height={ALTO + BANDA_X} fill="transparent" />
              {b.valor > 0 && (
                <rect
                  x={cx - grosor / 2}
                  y={ALTO - alto}
                  width={grosor}
                  height={alto}
                  rx={4}
                  fill={AZUL_ELECTRICO}
                  fillOpacity={destacada ? 1 : 0.85}
                />
              )}
              {b.valor > 0 && (
                <rect x={cx - grosor / 2} y={ALTO - 4} width={grosor} height={4} fill={AZUL_ELECTRICO} fillOpacity={destacada ? 1 : 0.85} />
              )}
              <text x={cx} y={ALTO + 12} textAnchor="middle" fontSize={8.5} fill="currentColor" fillOpacity={destacada ? 0.9 : 0.5}>
                {b.etiqueta}
              </text>
            </g>
          );
        })}
      </Box>

      <Typography variant="caption" color="text.secondary">
        {activo !== null ? barras[activo].etiqueta : "Total"}:{" "}
        <Box component="span" sx={{ fontWeight: 700, color: "text.primary" }}>
          {activo !== null ? barras[activo].valor : barras.reduce((s, b) => s + b.valor, 0)} {unidad}
        </Box>
      </Typography>

      <Link component="button" type="button" variant="caption" underline="hover" onClick={() => setVerTabla((v) => !v)} sx={{ alignSelf: "flex-start" }}>
        {verTabla ? "Ocultar los datos" : "Ver los datos"}
      </Link>

      <Collapse in={verTabla}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Semana</TableCell>
              <TableCell align="right">{unidad}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {barras.map((b, i) => (
              <TableRow key={i}>
                <TableCell>{b.etiqueta}</TableCell>
                <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {b.valor}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Collapse>
    </Stack>
  );
}
