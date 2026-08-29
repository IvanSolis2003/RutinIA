export const NIVELES = [
  { valor: "principiante", etiqueta: "Principiante", detalle: "Empiezo ahora o llevo menos de 6 meses" },
  { valor: "intermedio", etiqueta: "Intermedio", detalle: "Entreno hace mas de 6 meses de forma regular" },
  { valor: "avanzado", etiqueta: "Avanzado", detalle: "Llevo anos entrenando y conozco mi tecnica" },
] as const;

export const OBJETIVOS = [
  { valor: "fuerza", etiqueta: "Fuerza", detalle: "Levantar mas peso" },
  { valor: "hipertrofia", etiqueta: "Hipertrofia", detalle: "Ganar masa muscular" },
  { valor: "perdida_grasa", etiqueta: "Perdida de grasa", detalle: "Bajar porcentaje graso" },
  { valor: "resistencia", etiqueta: "Resistencia", detalle: "Aguantar mas tiempo" },
] as const;

export const EQUIPO_PESO_CORPORAL = "peso corporal";

export const TIPOS_FOTO = [
  { valor: "frente", etiqueta: "De frente" },
  { valor: "perfil", etiqueta: "De perfil" },
] as const;

export const VALORES_NIVEL: string[] = NIVELES.map((n) => n.valor);
export const VALORES_OBJETIVO: string[] = OBJETIVOS.map((o) => o.valor);
export const VALORES_TIPO_FOTO: string[] = TIPOS_FOTO.map((t) => t.valor);

export const DIAS_SEMANA = [
  { valor: 1, corto: "Lun", largo: "Lunes" },
  { valor: 2, corto: "Mar", largo: "Martes" },
  { valor: 3, corto: "Mie", largo: "Miercoles" },
  { valor: 4, corto: "Jue", largo: "Jueves" },
  { valor: 5, corto: "Vie", largo: "Viernes" },
  { valor: 6, corto: "Sab", largo: "Sabado" },
  { valor: 7, corto: "Dom", largo: "Domingo" },
] as const;

export const DIAS_SUGERIDOS = [1, 3, 5];

// Vive aca y no en lib/password porque lo leen componentes de cliente: ese
// modulo usa node:crypto y arrastrarlo al navegador rompe el bundle entero.
export const LARGO_MINIMO_PASSWORD = 8;

// Los topes del asistente viven aca y no en lib/gemini porque los lee el
// chat, que es un componente de cliente: importarlos desde alli arrastraria
// al navegador el modulo que maneja la API key.
export const LIMITE_MENSAJES_DIARIOS = 20;
export const LIMITE_MENSAJES_GLOBAL = 180;
