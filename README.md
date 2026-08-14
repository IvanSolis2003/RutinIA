# RutinIA

App mobile-first que genera rutinas de entrenamiento personalizadas segun los objetivos y el equipamiento disponible de cada usuario, con asistente conversacional y registro fotografico de progreso.

El plan completo del producto, el roadmap por etapas y las reglas de trabajo estan en [CLAUDE.md](CLAUDE.md).

## Stack

- Next.js (App Router) + TypeScript
- PostgreSQL (Neon) + Prisma ORM
- MUI con paleta propia (azul electrico / gris claro)
- Cloudinary para fotos de progreso
- Gemini API para el asistente
- MediaPipe Pose en cliente para el comparador de fotos
- PWA (manifest + service worker)
- Deploy en Vercel

## Puesta en marcha

```bash
npm install
cp .env.example .env
npm run dev
```

Completar las variables de `.env` antes de levantar el proyecto. La lista y su proposito estan en la seccion 3 de [CLAUDE.md](CLAUDE.md).

## Scripts

| Script | Que hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de produccion |
| `npm run start` | Sirve el build de produccion |
| `npm run lint` | ESLint |

## Estructura

```
app/          rutas, layout, theme MUI, manifest PWA
lib/          clientes compartidos (Prisma, Cloudinary) y paleta
prisma/       schema y migraciones
public/       iconos y service worker
```

## Autenticacion

Login con correo y contraseña en `/entrar`. Las contraseñas se guardan
hasheadas con `scrypt` de Node (sal aleatoria por usuario, comparacion en
tiempo constante) en `lib/password.ts`. La sesion es una cookie `httpOnly`
firmada con HMAC sobre `NEXTAUTH_SECRET`, en `lib/sesion.ts`.

Todas las rutas exigen sesion y redirigen a `/entrar` sin ella. El registro
publico no existe a proposito: los usuarios se crean por linea de comandos.

```bash
node scripts/crear-usuario.ts <correo> <password> [nivel] [objetivo]
```

Vuelve a correrlo con el mismo correo para cambiar la contraseña.

Sigue pendiente migrar a NextAuth, como indica la seccion 2 del plan, si se
quiere registro publico o proveedores externos.

## Grounding de Gemini

El asistente pide cada respuesta con `google_search` activado, como indica la
seccion 6 del plan. La clave actual esta en el free tier, que **no incluye
grounding**: esas peticiones devuelven `429 RESOURCE_EXHAUSTED` mientras la
generacion normal responde 200 sin problema.

Por eso `lib/gemini.ts` reintenta sin la herramienta cuando ve un 429. El
asistente funciona igual, solo que sin acceso a informacion actual. Si algun dia
se habilita billing en el proyecto de Google, el grounding empieza a funcionar
solo, sin tocar codigo.

## Branches

- `main` — solo etapas validadas manualmente
- `staging` — integracion de etapas completadas
- `feature/etapa-N-descripcion` — trabajo de cada etapa
