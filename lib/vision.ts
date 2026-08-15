import { MODELO } from "./gemini.ts";

const BASE = "https://generativelanguage.googleapis.com/v1beta";

export const CONFIANZAS = ["alta", "media", "baja"] as const;
export type Confianza = (typeof CONFIANZAS)[number];

export type Reconocimiento =
  | { ok: true; equipamiento: string[]; confianza: Confianza }
  | { ok: false; error: string };

export function instruccionDeReconocimiento(catalogo: string[]): string {
  return `Eres un clasificador de equipamiento de entrenamiento.

Mira la imagen y responde SOLO con este JSON, sin texto alrededor:
{"equipamiento": ["..."], "confianza": "alta"}

Los valores permitidos son exactamente estos y ninguno mas:
${catalogo.map((c) => `- ${c}`).join("\n")}

Reglas:
- Lista solo lo que VES con claridad en la imagen.
- Puedes listar varios si aparecen varios implementos.
- Si ves algo que no esta en la lista, omitelo. No inventes valores.
- Si no distingues ningun implemento, responde {"equipamiento": [], "confianza": "baja"}.
- "confianza" refleja que tan seguro estas: alta, media o baja.`;
}

export async function reconocerEquipamientoEnImagen(
  imagenBase64: string,
  tipoMime: string,
  catalogo: string[]
): Promise<Reconocimiento> {
  const clave = process.env.GEMINI_API_KEY;

  if (!clave) {
    return { ok: false, error: "El reconocimiento por foto no esta configurado." };
  }

  let respuesta: Response;

  try {
    respuesta = await fetch(`${BASE}/models/${MODELO}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": clave, "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ inline_data: { mime_type: tipoMime, data: imagenBase64 } }] },
        ],
        systemInstruction: { parts: [{ text: instruccionDeReconocimiento(catalogo) }] },
        generationConfig: {
          maxOutputTokens: 300,
          temperature: 0,
          responseMimeType: "application/json",
        },
      }),
    });
  } catch {
    return { ok: false, error: "No pudimos contactar al servicio. Revisa tu conexion." };
  }

  if (respuesta.status === 429) {
    return { ok: false, error: "Se agoto la cuota gratuita por ahora. Marca tu equipamiento a mano." };
  }

  if (respuesta.status === 503) {
    return { ok: false, error: "El servicio esta saturado. Prueba de nuevo en un momento." };
  }

  if (!respuesta.ok) {
    return { ok: false, error: "No pudimos analizar la foto. Marca tu equipamiento a mano." };
  }

  const json = (await respuesta.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };

  const texto = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";

  let crudo: unknown;
  try {
    crudo = JSON.parse(texto);
  } catch {
    return { ok: false, error: "La respuesta del analisis no se pudo leer. Intenta otra foto." };
  }

  const objeto = crudo as { equipamiento?: unknown; confianza?: unknown };
  const lista = Array.isArray(objeto.equipamiento) ? objeto.equipamiento : [];

  const equipamiento = [
    ...new Set(
      lista
        .filter((x): x is string => typeof x === "string")
        .map((x) => x.trim().toLowerCase())
        .filter((x) => catalogo.includes(x))
    ),
  ];

  const confianza = CONFIANZAS.includes(objeto.confianza as Confianza)
    ? (objeto.confianza as Confianza)
    : "baja";

  return { ok: true, equipamiento, confianza };
}
