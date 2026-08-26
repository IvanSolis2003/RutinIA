// Sustituto de next/cache: fuera de Next no hay nada que revalidar,
// pero registramos las rutas para poder comprobarlas si hace falta.
const revalidadas = [];
export function revalidatePath(ruta) { revalidadas.push(ruta); }
export function revalidateTag(etiqueta) { revalidadas.push(etiqueta); }
export function leerRevalidadas() { return [...revalidadas]; }
