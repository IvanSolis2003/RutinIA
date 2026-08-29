import { AZUL_ELECTRICO, TEXTO_PRINCIPAL, TEXTO_SECUNDARIO } from "./colores";

const API_RESEND = "https://api.resend.com/emails";

export type Envio = { ok: true; id: string } | { ok: false; error: string };

export function plantillaVerificacion(enlace: string): string {
  return `<!doctype html>
<html lang="es">
<body style="margin:0;padding:32px 16px;background:#EEF1F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#FFFFFF;border-radius:14px;padding:32px;">
    <tr><td>
      <h1 style="margin:0 0 8px;font-size:24px;color:${TEXTO_PRINCIPAL};">Confirma tu correo</h1>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
        Creaste una cuenta en RutinIA. Confirma que este correo es tuyo para seguir.
      </p>
      <a href="${enlace}" style="display:inline-block;background:${AZUL_ELECTRICO};color:#FFFFFF;text-decoration:none;padding:13px 26px;border-radius:9px;font-weight:600;font-size:15px;">
        Confirmar mi correo
      </a>
      <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
        Si el boton no funciona, copia esta direccion en tu navegador:<br>
        <span style="color:${TEXTO_PRINCIPAL};word-break:break-all;">${enlace}</span>
      </p>
      <p style="margin:20px 0 0;font-size:13px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
        El enlace vence en 24 horas. Despues de confirmar, un administrador tiene que
        habilitar tu cuenta antes de que puedas entrar.
      </p>
      <p style="margin:24px 0 0;font-size:12px;color:${TEXTO_SECUNDARIO};">
        Si no fuiste tu, ignora este correo.
      </p>
    </td></tr>
  </table>
</body>
</html>`;
}

export function plantillaReinicio(enlace: string): string {
  return `<!doctype html>
<html lang="es">
<body style="margin:0;padding:32px 16px;background:#EEF1F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#FFFFFF;border-radius:14px;padding:32px;">
    <tr><td>
      <h1 style="margin:0 0 8px;font-size:24px;color:${TEXTO_PRINCIPAL};">Cambia tu contraseña</h1>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
        Pediste una contraseña nueva para tu cuenta de RutinIA. Elige una desde aqui.
      </p>
      <a href="${enlace}" style="display:inline-block;background:${AZUL_ELECTRICO};color:#FFFFFF;text-decoration:none;padding:13px 26px;border-radius:9px;font-weight:600;font-size:15px;">
        Elegir contraseña nueva
      </a>
      <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
        Si el boton no funciona, copia esta direccion en tu navegador:<br>
        <span style="color:${TEXTO_PRINCIPAL};word-break:break-all;">${enlace}</span>
      </p>
      <p style="margin:20px 0 0;font-size:13px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
        El enlace vence en 24 horas y sirve una sola vez. Al usarlo se cierran todas
        las sesiones abiertas de tu cuenta.
      </p>
      <p style="margin:24px 0 0;font-size:12px;color:${TEXTO_SECUNDARIO};">
        Si no fuiste tu, ignora este correo: tu contraseña actual sigue funcionando.
      </p>
    </td></tr>
  </table>
</body>
</html>`;
}

export function plantillaRecordatorio(
  motivos: readonly string[],
  base: string,
  nombre: string | null
): string {
  const saludo = nombre ? `Hola ${nombre},` : "Hola,";

  const bloques = motivos.map((motivo) =>
    motivo === "entrenar"
      ? `<p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
           Hoy es uno de tus dias de entrenamiento y todavia no registraste la sesion.
         </p>
         <a href="${base}/rutina" style="display:inline-block;background:${AZUL_ELECTRICO};color:#FFFFFF;text-decoration:none;padding:13px 26px;border-radius:9px;font-weight:600;font-size:15px;">
           Ver mi rutina de hoy
         </a>`
      : `<p style="margin:24px 0 20px;font-size:15px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
           Hace un mes que no te sacas fotos de progreso. Son las que despues te dejan
           comparar y ver el cambio.
         </p>
         <a href="${base}/progreso" style="display:inline-block;background:#FFFFFF;color:${AZUL_ELECTRICO};text-decoration:none;padding:12px 25px;border-radius:9px;font-weight:600;font-size:15px;border:1px solid ${AZUL_ELECTRICO};">
           Sacarme las fotos
         </a>`
  );

  return `<!doctype html>
<html lang="es">
<body style="margin:0;padding:32px 16px;background:#EEF1F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#FFFFFF;border-radius:14px;padding:32px;">
    <tr><td>
      <h1 style="margin:0 0 8px;font-size:22px;color:${TEXTO_PRINCIPAL};">${saludo}</h1>
      ${bloques.join("")}
      <p style="margin:28px 0 0;font-size:12px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
        Si prefieres no recibir estos avisos, los puedes apagar en tu perfil:
        <a href="${base}/perfil" style="color:${TEXTO_SECUNDARIO};">${base}/perfil</a>
      </p>
    </td></tr>
  </table>
</body>
</html>`;
}

export function plantillaAprobacion(): string {
  return `<!doctype html>
<html lang="es">
<body style="margin:0;padding:32px 16px;background:#EEF1F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#FFFFFF;border-radius:14px;padding:32px;">
    <tr><td>
      <h1 style="margin:0 0 8px;font-size:24px;color:${TEXTO_PRINCIPAL};">Tu cuenta esta lista</h1>
      <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:${TEXTO_SECUNDARIO};">
        Habilitamos tu cuenta en RutinIA. Ya puedes entrar y armar tu rutina.
      </p>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function enviarCorreo(
  para: string,
  asunto: string,
  html: string
): Promise<Envio> {
  const clave = process.env.RESEND_API_KEY;
  const remitente = process.env.CORREO_REMITENTE;

  if (!clave || !remitente) {
    return { ok: false, error: "El envio de correos no esta configurado." };
  }

  let respuesta: Response;

  try {
    respuesta = await fetch(API_RESEND, {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: remitente, to: [para], subject: asunto, html }),
    });
  } catch {
    return { ok: false, error: "No pudimos contactar al servicio de correo." };
  }

  const cuerpo = (await respuesta.json().catch(() => null)) as
    | { id?: string; message?: string }
    | null;

  if (!respuesta.ok) {
    if (respuesta.status === 403) {
      return {
        ok: false,
        error:
          "El remitente de prueba solo puede escribirle a la cuenta duena de Resend. Verifica un dominio para escribir a cualquiera.",
      };
    }
    return { ok: false, error: cuerpo?.message ?? "No se pudo enviar el correo." };
  }

  return { ok: true, id: cuerpo?.id ?? "" };
}
