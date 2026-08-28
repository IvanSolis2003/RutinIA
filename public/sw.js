// v3: la v2 respondia undefined cuando fallaba una navegacion y no habia nada
// cacheado, y el navegador mostraba "This page couldn't load". Ademas guardaba
// con cache-first cualquier GET, incluidos los payloads de Next, asi que
// despues de un deploy podia mezclar codigo viejo con servidor nuevo.
const CACHE = "rutinia-v3";
const RECURSOS_BASE = ["/icono.svg", "/manifest.webmanifest"];

const SIN_CONEXION = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sin conexion — RutinIA</title></head>
<body style="margin:0;display:flex;min-height:100vh;align-items:center;justify-content:center;background:#EEF1F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1A1F2B;">
<div style="text-align:center;padding:24px;max-width:22rem;">
<h1 style="font-size:20px;margin:0 0 8px;">Sin conexion</h1>
<p style="margin:0 0 20px;color:#5A6478;line-height:1.6;">No pudimos cargar esta pantalla. Revisa tu conexion y vuelve a intentar.</p>
<button onclick="location.reload()" style="background:#2962FF;color:#fff;border:0;padding:12px 24px;border-radius:9px;font-size:15px;font-weight:600;">Reintentar</button>
</div></body></html>`;

function respuestaSinConexion() {
  return new Response(SIN_CONEXION, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.allSettled(RECURSOS_BASE.map((recurso) => cache.add(recurso)))
      )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(
          claves.filter((clave) => clave !== CACHE).map((clave) => caches.delete(clave))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Solo guardamos lo que no cambia de contenido sin cambiar de nombre. Los
// chunks de Next llevan hash, asi que son seguros; el HTML y los payloads del
// servidor no lo son.
function esInmutable(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/mediapipe/") ||
    /\.(png|jpg|jpeg|webp|svg|woff2?)$/i.test(url.pathname)
  );
}

self.addEventListener("fetch", (evento) => {
  const peticion = evento.request;
  const url = new URL(peticion.url);

  if (peticion.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  // Los payloads de navegacion de Next dependen del despliegue activo: si se
  // sirven de una version vieja, el cliente le habla al servidor con ids de
  // server action que ya no existen.
  if (url.searchParams.has("_rsc")) {
    return;
  }

  if (peticion.mode === "navigate") {
    evento.respondWith(
      fetch(peticion).catch(async () => {
        const cacheada = await caches.match(peticion);
        return cacheada ?? respuestaSinConexion();
      })
    );
    return;
  }

  if (!esInmutable(url)) {
    return;
  }

  evento.respondWith(
    caches.match(peticion).then((cacheada) => {
      if (cacheada) return cacheada;

      return fetch(peticion)
        .then((respuesta) => {
          if (respuesta.ok) {
            const copia = respuesta.clone();
            caches.open(CACHE).then((cache) => cache.put(peticion, copia));
          }
          return respuesta;
        })
        .catch(() => Response.error());
    })
  );
});
