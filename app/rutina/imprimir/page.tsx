import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioId } from "@/lib/sesion";
import BotonEnlace from "../../boton-enlace";
import BotonImprimir from "./boton-imprimir";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Rutina para imprimir — RutinIA",
};

const NOMBRE_DIA: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miercoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sabado",
  7: "Domingo",
};

const ESTILOS_IMPRESION = `
@media print {
  .no-imprimir { display: none !important; }
  .hoja-rutina { padding: 0 !important; max-width: none !important; }
  .dia-rutina { break-inside: avoid; page-break-inside: avoid; }
  body { background: #fff !important; }
}
.tabla-rutina { width: 100%; border-collapse: collapse; font-size: 14px; }
.tabla-rutina th {
  text-align: left;
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #5A6478;
  font-weight: 600;
  padding: 6px 8px;
  border-bottom: 1px solid #C3CDDF;
}
.tabla-rutina td { padding: 9px 8px; border-bottom: 1px solid #E3E8EF; vertical-align: top; }
.tabla-rutina .num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.tabla-rutina .anotar { color: #C3CDDF; letter-spacing: 0.1em; }
`;

export default async function ImprimirPage() {
  const userId = await obtenerUsuarioId();

  if (!userId) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Imprimir rutina
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Completa el onboarding para tener una rutina que imprimir.
          </Typography>
          <BotonEnlace href="/onboarding" variant="contained" fullWidth>
            Ir al onboarding
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, level: true, goal: true },
  });

  const rutina = await prisma.routine.findFirst({
    where: { userId, active: true },
    orderBy: { createdAt: "desc" },
    include: {
      exercises: {
        orderBy: [{ dayOfWeek: "asc" }],
        include: { exercise: { select: { name: true, muscleGroup: true } } },
      },
    },
  });

  if (!rutina || rutina.exercises.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <Typography variant="h1" color="primary">
            Imprimir rutina
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Todavia no tienes una rutina activa.
          </Typography>
          <BotonEnlace href="/rutina" variant="contained" fullWidth>
            Volver a mi rutina
          </BotonEnlace>
        </Stack>
      </Container>
    );
  }

  const porDia = new Map<number, typeof rutina.exercises>();

  for (const ejercicio of rutina.exercises) {
    const actual = porDia.get(ejercicio.dayOfWeek) ?? [];
    actual.push(ejercicio);
    porDia.set(ejercicio.dayOfWeek, actual);
  }

  const dias = [...porDia.keys()].sort((a, b) => a - b);

  return (
    <>
      <style>{ESTILOS_IMPRESION}</style>
      <Container maxWidth="sm" className="hoja-rutina" sx={{ py: 4 }}>
        <Stack spacing={3}>
          <Stack spacing={0.5}>
            <Typography variant="h1" sx={{ fontSize: "1.75rem" }}>
              RutinIA
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {usuario?.name ? `${usuario.name} · ` : ""}
              {usuario?.level} · {usuario?.goal?.replace("_", " ")}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Semana del {rutina.weekStart.toLocaleDateString("es-CL")} · {dias.length} dias
            </Typography>
          </Stack>

          {dias.map((dia) => (
            <div key={dia} className="dia-rutina">
              <Typography variant="h2" sx={{ fontSize: "1.1rem", mb: 1 }}>
                {NOMBRE_DIA[dia]}
              </Typography>
              <table className="tabla-rutina">
                <thead>
                  <tr>
                    <th>Ejercicio</th>
                    <th className="num">Objetivo</th>
                    <th className="num">Hecho</th>
                  </tr>
                </thead>
                <tbody>
                  {porDia.get(dia)!.map((ejercicio) => (
                    <tr key={ejercicio.id}>
                      <td>
                        {ejercicio.exercise.name}
                        <br />
                        <span style={{ color: "#5A6478", fontSize: "12px" }}>
                          {ejercicio.exercise.muscleGroup}
                        </span>
                      </td>
                      <td className="num">
                        {ejercicio.targetSets} x {ejercicio.targetReps}
                        {ejercicio.targetKg !== null ? (
                          <>
                            <br />
                            {ejercicio.targetKg} kg
                          </>
                        ) : null}
                      </td>
                      <td className="num anotar">______</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

          <Stack spacing={1.5} className="no-imprimir">
            <BotonImprimir />
            <BotonEnlace href="/rutina" variant="outlined" fullWidth>
              Volver a mi rutina
            </BotonEnlace>
          </Stack>
        </Stack>
      </Container>
    </>
  );
}
