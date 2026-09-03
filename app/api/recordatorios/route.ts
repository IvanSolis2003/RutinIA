import { prisma } from "@/lib/prisma";
import { enviarCorreo, plantillaRecordatorio } from "@/lib/correo";
import { baseDeLaApp } from "@/lib/cuentas";
import { asuntoDe, decidir } from "@/lib/recordatorios";

export const dynamic = "force-dynamic";

// Reusa NEXTAUTH_SECRET, que quedo sin uso al pasar las sesiones a la base.
// Si algun dia se define CRON_SECRET en Vercel, manda ese.
function secreto(): string | null {
  return process.env.CRON_SECRET ?? process.env.NEXTAUTH_SECRET ?? null;
}

export async function GET(peticion: Request) {
  const esperado = secreto();

  if (!esperado) {
    return Response.json({ ok: false, error: "sin secreto configurado" }, { status: 500 });
  }

  if (peticion.headers.get("authorization") !== `Bearer ${esperado}`) {
    return Response.json({ ok: false, error: "no autorizado" }, { status: 401 });
  }

  const ahora = new Date();
  const base = baseDeLaApp();

  const cuentas = await prisma.user.findMany({
    where: { aprobado: true, emailVerificado: { not: null }, recordatorios: true },
    select: {
      id: true,
      email: true,
      name: true,
      diasEntrenamiento: true,
      createdAt: true,
      ultimoRecordatorio: true,
      ultimoRecordatorioFoto: true,
      routines: { where: { active: true }, select: { id: true }, take: 1 },
      sessions: { orderBy: { date: "desc" }, take: 1, select: { date: true } },
      photos: { orderBy: { takenAt: "desc" }, take: 1, select: { takenAt: true } },
    },
  });

  let enviados = 0;
  const omitidos: Record<string, number> = {};
  const errores: string[] = [];

  for (const cuenta of cuentas) {
    const decision = decidir(
      {
        recordatorios: true,
        diasEntrenamiento: cuenta.diasEntrenamiento,
        tieneRutina: cuenta.routines.length > 0,
        creadaEl: cuenta.createdAt,
        ultimaSesion: cuenta.sessions[0]?.date ?? null,
        ultimaFoto: cuenta.photos[0]?.takenAt ?? null,
        ultimoRecordatorio: cuenta.ultimoRecordatorio,
        ultimoRecordatorioFoto: cuenta.ultimoRecordatorioFoto,
      },
      ahora
    );

    if (!decision.enviar) {
      omitidos[decision.razon] = (omitidos[decision.razon] ?? 0) + 1;
      continue;
    }

    const envio = await enviarCorreo(
      cuenta.email,
      asuntoDe(decision.motivos),
      plantillaRecordatorio(decision.motivos, base, cuenta.name)
    );

    if (!envio.ok) {
      errores.push(envio.error);
      continue;
    }

    // Solo marcamos despues de que el correo salio: si falla, mañana se
    // vuelve a intentar en vez de darlo por hecho. ultimoRecordatorioFoto
    // solo se toca cuando el aviso incluyo el motivo de la foto: es la
    // referencia que evita mandarlo todos los dias mientras nunca suba una.
    await prisma.user.update({
      where: { id: cuenta.id },
      data: {
        ultimoRecordatorio: ahora,
        ...(decision.motivos.includes("foto") ? { ultimoRecordatorioFoto: ahora } : {}),
      },
    });

    enviados++;
  }

  return Response.json({
    ok: true,
    revisadas: cuentas.length,
    enviados,
    omitidos,
    errores: errores.slice(0, 5),
  });
}
