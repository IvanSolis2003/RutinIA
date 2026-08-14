export const DIAS_ENTRE_FOTOS = 30;

export function diasDesde(fecha: Date, ahora: Date = new Date()): number {
  const milisegundos = ahora.getTime() - fecha.getTime();
  return Math.floor(milisegundos / (1000 * 60 * 60 * 24));
}

export function tocaSacarseFoto(ultima: Date | null, ahora: Date = new Date()): boolean {
  if (!ultima) return true;
  return diasDesde(ultima, ahora) >= DIAS_ENTRE_FOTOS;
}

export function claveDeDia(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}
