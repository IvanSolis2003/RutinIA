// Sustituto de lib/correo para las pruebas: registra los envios en memoria en
// vez de gastar cuota real de Resend. Se activa con RUTINIA_CORREO_FALSO=1.
const enviados = [];

export async function enviarCorreo(para, asunto, html) {
  enviados.push({ para, asunto, html });
  return { ok: true, id: `falso-${enviados.length}` };
}

export function plantillaVerificacion(enlace) {
  return `verificacion: ${enlace}`;
}

export function plantillaReinicio(enlace) {
  return `reinicio: ${enlace}`;
}

export function plantillaAprobacion() {
  return "aprobacion";
}

export function correosEnviados() {
  return enviados;
}

export function limpiarCorreos() {
  enviados.length = 0;
}

export function plantillaRecordatorio(motivos, base, nombre) {
  const saludo = nombre ? `Hola ${nombre}` : "Hola";
  return `${saludo} | motivos: ${motivos.join(",")} | ${base}/rutina ${base}/progreso ${base}/perfil`;
}
