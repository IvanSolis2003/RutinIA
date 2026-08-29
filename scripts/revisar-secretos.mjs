// Revisa que ningun modulo con acceso a secretos termine en el navegador y
// que no haya credenciales escritas en el codigo. Se corre a mano o en CI.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";

let fallos = 0;
function revisar(condicion, texto) {
  console.log(`  ${condicion ? "ok      " : "FALLA   "} ${texto}`);
  if (!condicion) fallos++;
}

// Variables cuyo valor no debe salir jamas del servidor.
const SECRETAS = [
  "DATABASE_URL",
  "NEXTAUTH_SECRET",
  "CRON_SECRET",
  "GEMINI_API_KEY",
  "RESEND_API_KEY",
  "CLOUDINARY_API_SECRET",
  "CLOUDINARY_API_KEY",
];

const APIS_DE_NODE = /from\s+"node:|require\("node:/;

function archivos(dir) {
  const salida = [];
  for (const nombre of readdirSync(dir)) {
    if (nombre === "generated" || nombre === "node_modules") continue;
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) salida.push(...archivos(ruta));
    else if (/\.tsx?$/.test(nombre)) salida.push(ruta);
  }
  return salida;
}

const todos = [...archivos("app"), ...archivos("lib")];

console.log("=== modulos que solo pueden vivir en el servidor ===");

const soloServidor = new Map();
for (const ruta of todos) {
  const codigo = readFileSync(ruta, "utf8");
  const motivos = [];

  if (APIS_DE_NODE.test(codigo)) motivos.push("APIs de node:");

  const usadas = SECRETAS.filter((v) => codigo.includes(`process.env.${v}`));
  if (usadas.length > 0) motivos.push(`lee ${usadas.join(", ")}`);

  if (motivos.length > 0) soloServidor.set(resolve(ruta), motivos);
}

for (const [ruta, motivos] of soloServidor) {
  console.log(`  ${ruta.replace(resolve(".") + "\\", "").replace(/\\/g, "/")} — ${motivos.join(" · ")}`);
}
revisar(soloServidor.size > 0, `se identificaron ${soloServidor.size}`);

function resolverImport(desde, especificador) {
  let base;
  if (especificador.startsWith("@/")) base = resolve(especificador.slice(2));
  else if (especificador.startsWith(".")) base = resolve(dirname(desde), especificador);
  else return null;

  for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    try { statSync(base + ext); return resolve(base + ext); } catch {}
  }
  return null;
}

console.log("\n=== ningun componente de cliente los importa ===");
const clientes = todos.filter((r) => readFileSync(r, "utf8").startsWith('"use client"'));

const cruces = [];
for (const cliente of clientes) {
  const codigo = readFileSync(cliente, "utf8");
  for (const m of codigo.matchAll(/from\s+"([^"]+)"/g)) {
    const destino = resolverImport(cliente, m[1]);
    if (destino && soloServidor.has(destino)) {
      cruces.push(`${cliente.replace(/\\/g, "/")} -> ${m[1]} (${soloServidor.get(destino).join(", ")})`);
    }
  }
}
for (const c of cruces) console.log(`    ${c}`);
revisar(clientes.length > 0, `${clientes.length} componentes de cliente revisados`);
revisar(cruces.length === 0, cruces.length === 0 ? "ninguno arrastra un modulo de servidor" : `${cruces.length} cruces`);

console.log("\n=== ninguna credencial escrita en el codigo ===");
const PATRONES = [
  ["clave de Resend", /\bre_[A-Za-z0-9_-]{20,}/],
  ["clave de Google", /\bAIza[A-Za-z0-9_-]{30,}/],
  ["clave de Gemini", /\bAQ\.[A-Za-z0-9_-]{30,}/],
  ["cadena postgres", /postgres(ql)?:\/\/[^\s"']{10,}/],
  ["url de cloudinary", /cloudinary:\/\/[^\s"']+/],
  ["clave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

const revisables = [...todos, ...archivos("scripts").filter((r) => /\.tsx?$/.test(r))];
let escritas = 0;

for (const [nombre, patron] of PATRONES) {
  const donde = revisables.filter((r) => patron.test(readFileSync(r, "utf8")));
  if (donde.length > 0) {
    escritas += donde.length;
    console.log(`  ATENCION ${nombre} en ${donde.join(", ")}`);
  }
}
revisar(escritas === 0, escritas === 0 ? "no hay credenciales literales en el codigo" : `${escritas} encontradas`);

console.log("\n=== variables expuestas al navegador por diseño ===");
const publicas = new Set();
for (const ruta of todos) {
  for (const m of readFileSync(ruta, "utf8").match(/NEXT_PUBLIC_[A-Z0-9_]+/g) ?? []) publicas.add(m);
}
console.log(`  ${publicas.size === 0 ? "ninguna" : [...publicas].join(", ")}`);
revisar(
  [...publicas].every((v) => !SECRETAS.some((s) => v.includes(s.replace("NEXT_PUBLIC_", "")))),
  "ninguna variable publica contiene un secreto"
);

console.log(fallos === 0 ? "\nTODO OK" : `\n${fallos} FALLAS`);
process.exit(fallos === 0 ? 0 : 1);
