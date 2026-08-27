// Resuelve el alias "@/..." de tsconfig y la falta de extension, para poder
// correr con node archivos que Next resolveria solo. Sirve para probar server
// actions sin navegador.
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = pathToFileURL(process.cwd() + "/").href;
const EXTENSIONES = [".ts", ".tsx", ".mjs", ".js"];

function conExtension(url) {
  const ruta = fileURLToPath(url);
  if (existsSync(ruta) && /\.[a-z]+$/i.test(ruta)) return url;

  for (const ext of EXTENSIONES) {
    if (existsSync(ruta + ext)) return url + ext;
  }
  for (const ext of EXTENSIONES) {
    if (existsSync(`${ruta}/index${ext}`)) return `${url}/index${ext}`;
  }
  return url;
}

const SUSTITUTOS = {
  "next/headers": "./scripts/cookies-de-prueba.mjs",
  "next/cache": "./scripts/cache-de-prueba.mjs",
};

// Las pruebas que disparan correos no deben gastar cuota real de Resend.
if (process.env.RUTINIA_CORREO_FALSO === "1") {
  SUSTITUTOS["@/lib/correo"] = "./scripts/correo-de-prueba.mjs";
}

export function resolve(especificador, contexto, siguiente) {
  if (SUSTITUTOS[especificador]) {
    return siguiente(new URL(SUSTITUTOS[especificador].slice(2), RAIZ).href, contexto);
  }

  if (especificador.startsWith("@/")) {
    const url = new URL(especificador.slice(2), RAIZ).href;
    return siguiente(conExtension(url), contexto);
  }

  // relativos sin extension dentro del proyecto
  if (especificador.startsWith(".") && !/\.[a-z]+$/i.test(especificador) && contexto.parentURL?.startsWith("file:")) {
    const url = new URL(especificador, contexto.parentURL).href;
    return siguiente(conExtension(url), contexto);
  }

  return siguiente(especificador, contexto);
}
