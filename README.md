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

## Branches

- `main` — solo etapas validadas manualmente
- `staging` — integracion de etapas completadas
- `feature/etapa-N-descripcion` — trabajo de cada etapa
