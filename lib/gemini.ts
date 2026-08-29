export const MODELO = "gemini-3.5-flash-lite";

// Los topes viven en lib/opciones porque los lee el chat, que corre en el
// navegador. Importarlos desde aqui arrastraria este modulo, que maneja la
// API key, al bundle del cliente.
export {
  LIMITE_MENSAJES_DIARIOS as LIMITE_DIARIO,
  LIMITE_MENSAJES_GLOBAL as LIMITE_GLOBAL_DIARIO,
} from "./opciones";

const BASE = "https://generativelanguage.googleapis.com/v1beta";

export type Turno = { rol: "user" | "assistant"; texto: string };

export type RespuestaAsistente =
  | { ok: true; texto: string; conBusqueda: boolean }
  | { ok: false; error: string };

export const INSTRUCCION_SISTEMA = `Eres el asistente de RutinIA, una app de entrenamiento personalizado.

Como respondes:
- En español de Chile, directo y cercano, sin tratar al usuario de usted.
- Breve: dos o tres parrafos como maximo, salvo que te pidan detalle.
- Concreto. Si puedes dar un numero o un rango, dalo.
- Usa los datos del usuario que aparecen en el contexto. No inventes datos que no tengas.

Limites importantes:
- No eres medico. Si el usuario describe dolor, lesion, mareo o cualquier sintoma, dile
  que pare y consulte a un profesional de la salud. No sugieras diagnosticos.
- No recomiendes suplementos, farmacos ni dietas restrictivas.
- Si te preguntan algo fuera de entrenamiento, nutricion basica o el uso de la app,
  dilo y vuelve al tema.`;

function construirContexto(perfil: {
  nivel: string;
  objetivo: string;
  edad: number | null;
  alturaCm: number | null;
  pesoKg: number | null;
  equipamiento: string[];
  rutina: { dia: number; ejercicios: string[] }[];
}): string {
  const lineas = [
    `Nivel: ${perfil.nivel}`,
    `Objetivo: ${perfil.objetivo}`,
    perfil.edad !== null ? `Edad: ${perfil.edad}` : null,
    perfil.alturaCm !== null ? `Altura: ${perfil.alturaCm} cm` : null,
    perfil.pesoKg !== null ? `Peso: ${perfil.pesoKg} kg` : null,
    `Equipamiento: ${perfil.equipamiento.length > 0 ? perfil.equipamiento.join(", ") : "sin registrar"}`,
  ].filter((linea): linea is string => linea !== null);

  if (perfil.rutina.length > 0) {
    lineas.push("Rutina activa:");
    for (const dia of perfil.rutina) {
      lineas.push(`  Dia ${dia.dia}: ${dia.ejercicios.join(", ")}`);
    }
  } else {
    lineas.push("Rutina activa: todavia no genero una");
  }

  return `Datos del usuario:\n${lineas.join("\n")}`;
}

async function pedir(cuerpo: Record<string, unknown>, clave: string): Promise<Response> {
  return fetch(`${BASE}/models/${MODELO}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": clave, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });
}

export async function preguntar(
  historial: Turno[],
  perfil: Parameters<typeof construirContexto>[0]
): Promise<RespuestaAsistente> {
  const clave = process.env.GEMINI_API_KEY;

  if (!clave) {
    return { ok: false, error: "El asistente no esta configurado todavia." };
  }

  const contents = historial.map((turno) => ({
    role: turno.rol === "user" ? "user" : "model",
    parts: [{ text: turno.texto }],
  }));

  const base = {
    contents,
    systemInstruction: {
      parts: [{ text: `${INSTRUCCION_SISTEMA}\n\n${construirContexto(perfil)}` }],
    },
    generationConfig: { maxOutputTokens: 800, temperature: 0.7 },
  };

  let conBusqueda = true;
  let respuesta = await pedir({ ...base, tools: [{ google_search: {} }] }, clave);

  if (respuesta.status === 429) {
    conBusqueda = false;
    respuesta = await pedir(base, clave);
  }

  if (respuesta.status === 429) {
    return {
      ok: false,
      error: "Gemini alcanzo su cuota gratuita por ahora. Prueba de nuevo en unos minutos.",
    };
  }

  if (!respuesta.ok) {
    return { ok: false, error: "El asistente no pudo responder. Intenta de nuevo." };
  }

  const json = (await respuesta.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  };

  const candidato = json.candidates?.[0];
  const texto = candidato?.content?.parts
    ?.map((parte) => parte.text ?? "")
    .join("")
    .trim();

  if (!texto) {
    if (candidato?.finishReason === "SAFETY") {
      return { ok: false, error: "No puedo responder eso. Preguntame sobre tu entrenamiento." };
    }
    return { ok: false, error: "El asistente devolvio una respuesta vacia. Intenta de nuevo." };
  }

  return { ok: true, texto, conBusqueda };
}
