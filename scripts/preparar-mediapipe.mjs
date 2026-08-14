import { mkdir, copyFile, access, writeFile, readdir } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";

const RAIZ = process.cwd();
const ORIGEN_WASM = path.join(RAIZ, "node_modules", "@mediapipe", "tasks-vision", "wasm");
const DESTINO = path.join(RAIZ, "public", "mediapipe");
const DESTINO_WASM = path.join(DESTINO, "wasm");
const MODELO = path.join(DESTINO, "pose_landmarker_lite.task");
const URL_MODELO =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

const ARCHIVOS_WASM = [
  "vision_wasm_internal.js",
  "vision_wasm_internal.wasm",
  "vision_wasm_nosimd_internal.js",
  "vision_wasm_nosimd_internal.wasm",
];

async function existe(ruta) {
  try {
    await access(ruta, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function copiarWasm() {
  if (!(await existe(ORIGEN_WASM))) {
    console.warn("mediapipe: no encuentro los wasm en node_modules, se omite");
    return false;
  }

  await mkdir(DESTINO_WASM, { recursive: true });

  for (const archivo of ARCHIVOS_WASM) {
    const origen = path.join(ORIGEN_WASM, archivo);
    if (await existe(origen)) {
      await copyFile(origen, path.join(DESTINO_WASM, archivo));
    }
  }

  const copiados = await readdir(DESTINO_WASM);
  console.log(`mediapipe: ${copiados.length} archivos wasm en public/mediapipe/wasm`);
  return true;
}

async function bajarModelo() {
  if (await existe(MODELO)) {
    console.log("mediapipe: el modelo de pose ya estaba descargado");
    return true;
  }

  try {
    const respuesta = await fetch(URL_MODELO);

    if (!respuesta.ok) {
      console.warn(`mediapipe: el modelo respondio ${respuesta.status}, el comparador funcionara sin pose`);
      return false;
    }

    const datos = Buffer.from(await respuesta.arrayBuffer());
    await mkdir(DESTINO, { recursive: true });
    await writeFile(MODELO, datos);
    console.log(`mediapipe: modelo de pose descargado (${(datos.length / 1024 / 1024).toFixed(1)} MB)`);
    return true;
  } catch (error) {
    console.warn(`mediapipe: no se pudo descargar el modelo (${error.message}), el comparador funcionara sin pose`);
    return false;
  }
}

await copiarWasm();
await bajarModelo();
