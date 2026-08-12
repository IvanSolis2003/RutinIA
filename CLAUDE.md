# App de Entrenamiento Personalizado — Plan de Implementación

## 1. Visión del producto

App mobile-first que genera rutinas de entrenamiento personalizadas según los objetivos y el equipamiento disponible de cada usuario, con un asistente conversacional (Gemini) y registro fotográfico de progreso.

**Público objetivo:** personas que entrenan en casa o con equipamiento limitado y quieren rutinas adaptadas sin pagar un entrenador.

**Nombre: `RutinIA`**
Dominio candidato: `rutinia.cl` o `rutinia.iasmtech.com` mientras se valida el producto.

---

## 2. Stack técnico

- **Frontend + Backend:** Next.js (App Router) + TypeScript — API Routes / Server Actions como backend, sin servidor separado
- **Base de datos:** PostgreSQL (Neon) + Prisma ORM
- **UI:** MUI, adaptado a design system propio (ver sección 5)
- **Fotos:** Cloudinary (upload firmado desde cliente, solo se guarda URL en Postgres)
- **IA conversacional:** Gemini API (modelo Flash / Flash-Lite por cuota del free tier), con grounding de Google Search para preguntas que requieran info actual
- **Detección de pose (comparador de fotos, conteo de reps):** MediaPipe Pose, corre en cliente, sin costo de servidor
- **PWA:** manifest + service worker para instalación en home screen y caché offline de la rutina del día
- **Autenticación:** NextAuth
- **Deploy:** Vercel (consistente con otros proyectos de Iván como Davielle Orfebres)

### Supuestos a confirmar por Iván antes de Etapa 0
- Se asume que el repo se crea desde cero (no existe uno previo). Si ya existe, indicar URL/estructura antes de arrancar.

---

## 3. Variables de entorno (`.env`)

```
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
GEMINI_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Claude no debe inventar nombres alternativos a estos. Si necesita una variable nueva, debe mostrarla y esperar aprobación (según regla de "no nuevas dependencias/config sin aprobación").

---

## 4. Modelo de datos (Prisma)

```prisma
model User {
  id             String   @id @default(cuid())
  email          String   @unique
  name           String?
  age            Int?
  heightCm       Int?
  weightKg       Float?
  level          String   // principiante | intermedio | avanzado
  goal           String   // fuerza | hipertrofia | perdida_grasa | resistencia
  createdAt      DateTime @default(now())

  equipment      UserEquipment[]
  routines       Routine[]
  sessions       WorkoutSession[]
  photos         ProgressPhoto[]
  conversations  AssistantConversation[]
}

model Equipment {
  id     String @id @default(cuid())
  name   String @unique // ej. "mancuernas", "barra", "banca", "peso corporal"

  users     UserEquipment[]
  exercises ExerciseEquipment[]
}

model UserEquipment {
  userId      String
  equipmentId String
  user        User      @relation(fields: [userId], references: [id])
  equipment   Equipment @relation(fields: [equipmentId], references: [id])

  @@id([userId, equipmentId])
}

model Exercise {
  id           String   @id @default(cuid())
  name         String
  muscleGroup  String   // pecho | espalda | pierna | hombro | brazo | core
  description  String?
  videoUrl     String?

  equipment       ExerciseEquipment[]
  routineExercises RoutineExercise[]
}

model ExerciseEquipment {
  exerciseId  String
  equipmentId String
  exercise    Exercise  @relation(fields: [exerciseId], references: [id])
  equipment   Equipment @relation(fields: [equipmentId], references: [id])

  @@id([exerciseId, equipmentId])
}

model Routine {
  id        String   @id @default(cuid())
  userId    String
  weekStart DateTime
  active    Boolean  @default(true)
  createdAt DateTime @default(now())

  user      User              @relation(fields: [userId], references: [id])
  exercises RoutineExercise[]
  sessions  WorkoutSession[]
}

model RoutineExercise {
  id          String  @id @default(cuid())
  routineId   String
  exerciseId  String
  dayOfWeek   Int     // 1-7
  targetSets  Int
  targetReps  Int
  targetKg    Float?

  routine     Routine  @relation(fields: [routineId], references: [id])
  exercise    Exercise @relation(fields: [exerciseId], references: [id])
}

model WorkoutSession {
  id         String   @id @default(cuid())
  userId     String
  routineId  String
  date       DateTime @default(now())
  completed  Boolean  @default(false)
  notes      String?

  user       User     @relation(fields: [userId], references: [id])
  routine    Routine  @relation(fields: [routineId], references: [id])
  logs       ExerciseLog[]
}

model ExerciseLog {
  id         String  @id @default(cuid())
  sessionId  String
  exerciseId String
  setsDone   Int
  repsDone   Int
  kgUsed     Float?

  session    WorkoutSession @relation(fields: [sessionId], references: [id])
}

model ProgressPhoto {
  id         String   @id @default(cuid())
  userId     String
  type       String   // frente | perfil
  url        String
  weightKg   Float?
  takenAt    DateTime @default(now())

  user       User     @relation(fields: [userId], references: [id])
}

model AssistantConversation {
  id        String   @id @default(cuid())
  userId    String
  role      String   // user | assistant
  content   String
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id])
}
```

**Nota de privacidad:** `ProgressPhoto` y los campos físicos de `User` son datos sensibles. Nunca deben quedar en endpoints públicos ni ser accesibles entre usuarios distintos — todo query filtrado por `userId` de la sesión activa.

### Fuente del catálogo de ejercicios (seed)
Se usa la API pública/gratuita de **wger** (open source, sin costo, con datos de ejercicio por grupo muscular y equipo) para el import inicial vía script de seed. Alternativa manual si wger no cubre bien equipamiento tipo "mancuernas sueltas": completar a mano los ejercicios faltantes.

---

## 5. Design system

- **Color primario:** azul eléctrico
- **Fondo:** gris muy claro
- Mobile-first: botones grandes, cards en vez de tablas, poco scroll horizontal, carga progresiva de imágenes/historial
- Mantener consistencia con el `design-system.md` general de proyectos personales de Iván

---

## 6. Roadmap por etapas

**Etapa 0 — Setup del proyecto**
- Inicializar Next.js + TypeScript + Prisma + conexión a Neon
- Configurar MUI con paleta azul eléctrico / gris claro
- Configurar Cloudinary y variables de entorno (sección 3)
- Configurar PWA (manifest + service worker básico)

**Etapa 1 — Modelo de datos**
- Crear `schema.prisma` con las entidades de la sección 4
- Migraciones iniciales
- Script de seed usando la API de wger (ver sección 4) para catálogo base de ejercicios y equipamiento

**Etapa 2 — Onboarding**
- Formulario de datos personales + objetivo
- Selección de equipamiento disponible
- Captura de fotos iniciales (frente y perfil) con guía visual de posición

**Etapa 3 — Motor de generación de rutinas**
- Lógica de generación basada en objetivo + equipamiento (reglas propias, sin IA)
- Vista de rutina semanal

**Etapa 4 — Registro de entrenamiento y progresión**
- Registro de sesiones (`WorkoutSession` + `ExerciseLog`)
- Progresión automática (progressive overload)
- Detección de estancamiento

**Etapa 5 — Fotos de progreso y comparador**
- Galería de fotos por fecha
- Comparador con overlay (MediaPipe Pose)
- Recordatorio periódico de re-foto

**Etapa 6 — Asistente Gemini**
- Integración de Gemini API vía Server Action, con contexto del usuario (perfil, rutina actual, historial de `AssistantConversation`)
- Grounding con Google Search para preguntas generales
- Manejo de cuota del free tier: contador de mensajes restantes visible en la UI; al agotarse, deshabilitar el input del chat con mensaje explicativo y mostrar respuestas pre-armadas para las 5-10 preguntas más comunes (ej. "¿cómo ajusto el peso?", "¿qué hago si me duele algo?")

**Etapa 7 — Extras**
- Modo "sin equipo" (rutina alternativa)
- Exportar rutina a PDF
- Modo offline básico (caché de rutina del día)

Cada etapa se cierra con commit propio siguiendo la convención de la sección 7. No se avanza a la siguiente etapa sin que la anterior compile y pase lint.

---

## 7. Reglas de trabajo para Claude Code

Basadas en las reglas de Hazlo Ágil, adaptadas para este proyecto personal:

- Sin comentarios en el código
- Tocar solo los archivos dentro del alcance de la etapa actual
- Seguir los patrones ya establecidos en el proyecto; reutilizar antes de crear
- Cambios mínimos y quirúrgicos
- No agregar dependencias nuevas sin mostrarlas antes y esperar aprobación
- Mostrar diff exacto antes de aplicar cambios grandes o estructurales
- Todo en español (código, commits, comunicación)
- Ejecutar ESLint al final de cada etapa
- Ejecutar `npm run build` al final de cada etapa antes de commitear

**Diferencia clave respecto al flujo de Hazlo Ágil:** en este proyecto Claude **sí** hace commits y maneja las branches (a diferencia del trabajo de cliente, donde eso lo maneja Iván).

### Ambientes y branches

- Dos ambientes: `staging` y `main`
- Cada etapa del roadmap se trabaja en su propia branch: `feature/etapa-N-descripcion`
- Al completar una etapa (compila, pasa lint, cumple su alcance): commit y merge a `staging`
- `main` se actualiza solo con etapas validadas manualmente por Iván en `staging`

### Formato de commits

`etapa-N: descripción breve` (ej. `etapa-2: formulario de onboarding y captura de fotos iniciales`)

---

## 8. Siguiente paso

Arrancar Etapa 0 (setup del proyecto) siguiendo la sección 2 y 3.
