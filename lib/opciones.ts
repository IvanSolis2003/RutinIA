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
