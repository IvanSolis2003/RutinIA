# RutinIA

App pensada para el celular que arma tu rutina de entrenamiento según tu objetivo, el equipamiento que tienes, los días que puedes entrenar y el tiempo por sesión.

**[Ver la demo](https://rutinia-ten.vercel.app)** · Las credenciales de prueba están en [mi portafolio](https://dev.iasmtech.com).

## Qué se puede hacer

- **Generar un plan semanal** ajustado a tus días y a la duración de cada sesión.
- **Reconocer tu equipamiento con una foto**, usando IA.
- **Entrenar registrando cada serie**, con tiempo de descanso, progresión y fuerza estimada.
- **Conversar con un asistente** sobre tu entrenamiento.
- **Seguir tu progreso con fotos** y compararlas con detección de postura.
- **Imprimir la rutina** o guardarla en PDF.
- **Instalarla como app** (PWA) y recibir recordatorios por correo.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Aplicación | Next.js 16 (App Router), React 19, TypeScript |
| Interfaz | Material UI 9, PWA |
| Datos | PostgreSQL en Neon, Prisma 7 |
| IA y visión | Gemini API, MediaPipe Pose |
| Servicios | Cloudinary (fotos), Resend (correo) |
| Despliegue | Vercel, con tarea programada diaria |

El catálogo de ejercicios se importa desde [wger](https://wger.de).

## Decisiones técnicas

- **El plan se genera con lógica propia**, no con IA: es predecible y no depende de una cuota externa.
- **La detección de postura corre en el navegador**, sin enviar la foto a un servicio de visión para compararla.
- **Sesiones guardadas en la base**: la cookie lleva un token y la base solo conserva su huella, así una cuenta revocada queda fuera de inmediato.
- **Contraseñas protegidas con `scrypt`** y límite de intentos en el ingreso, el registro y la recuperación.
- **Cuentas con verificación por correo y aprobación manual**, recuperación de contraseña y eliminación completa, incluidas las fotos.
- **El asistente sigue respondiendo sin la búsqueda de Google** cuando la cuota gratuita de Gemini no la permite.

## Ejecutar en local

Necesitas Node.js 24, una base PostgreSQL en [Neon](https://neon.tech) y claves de Gemini, Cloudinary y Resend.

```bash
npm install
cp .env.example .env
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Completa el `.env` antes de migrar. Para los recordatorios agrega también `CRON_SECRET`.

Para crear un usuario y darle permisos de administrador:

```bash
node scripts/crear-usuario.ts <correo> <contraseña>
node scripts/hacer-admin.ts <correo>
```

## Estructura

```
app/       pantallas y la tarea de recordatorios
lib/       lógica del motor de rutinas y acceso a servicios
prisma/    modelo de datos, migraciones y carga inicial
scripts/   utilidades de línea de comandos
```

## Autor

**Iván Solís** · [Portafolio](https://dev.iasmtech.com) · [GitHub](https://github.com/IvanSolis2003)
