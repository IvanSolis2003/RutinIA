import { diaDeLaSemana } from "./resumen";

export const DIAS_ENTRE_FOTOS = 15;
export const DIAS_DE_GRACIA_PRIMERA_FOTO = 7;
export const HORAS_ENTRE_RECORDATORIOS = 20;

export type EstadoParaRecordar = {
  recordatorios: boolean;
  diasEntrenamiento: number[];
  tieneRutina: boolean;
  creadaEl: Date;
  ultimaSesion: Date | null;
  ultimaFoto: Date | null;
  ultimoRecordatorio: Date | null;
  ultimoRecordatorioFoto: Date | null;
};

export type Motivo = "entrenar" | "foto";

export type Decision =
  | { enviar: false; razon: string }
  | { enviar: true; motivos: Motivo[] };

function mismoDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function diasEntre(desde: Date, hasta: Date): number {
  return Math.floor((hasta.getTime() - desde.getTime()) / (24 * 60 * 60 * 1000));
}

export function tocaEntrenar(estado: EstadoParaRecordar, ahora: Date): boolean {
  if (!estado.tieneRutina) return false;

  // Sin dias elegidos no sabemos cuando le toca, y no vamos a inventarlo.
  if (estado.diasEntrenamiento.length === 0) return false;

  if (!estado.diasEntrenamiento.includes(diaDeLaSemana(ahora))) return false;

  // Ya entreno hoy: no hay nada que recordarle.
  if (estado.ultimaSesion && mismoDia(estado.ultimaSesion, ahora)) return false;

  return true;
}

function masReciente(a: Date | null, b: Date | null): Date | null {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}

export function tocaFoto(estado: EstadoParaRecordar, ahora: Date): boolean {
  // El punto de referencia es lo mas reciente entre la ultima foto real y el
  // ultimo aviso que le mandamos por no tener una. Sin esto, alguien que
  // nunca sube fotos queda comparado para siempre contra la fecha de
  // creacion de la cuenta, que no se mueve, y recibe el correo todos los
  // dias en vez de una vez cada DIAS_ENTRE_FOTOS.
  const referencia = masReciente(estado.ultimaFoto, estado.ultimoRecordatorioFoto);

  if (!referencia) {
    return diasEntre(estado.creadaEl, ahora) >= DIAS_DE_GRACIA_PRIMERA_FOTO;
  }

  return diasEntre(referencia, ahora) >= DIAS_ENTRE_FOTOS;
}

export function decidir(estado: EstadoParaRecordar, ahora: Date = new Date()): Decision {
  if (!estado.recordatorios) {
    return { enviar: false, razon: "los tiene desactivados" };
  }

  if (estado.ultimoRecordatorio) {
    const horas = (ahora.getTime() - estado.ultimoRecordatorio.getTime()) / (60 * 60 * 1000);
    if (horas < HORAS_ENTRE_RECORDATORIOS) {
      return { enviar: false, razon: "ya le escribimos hace poco" };
    }
  }

  const motivos: Motivo[] = [];
  if (tocaEntrenar(estado, ahora)) motivos.push("entrenar");
  if (tocaFoto(estado, ahora)) motivos.push("foto");

  if (motivos.length === 0) {
    return { enviar: false, razon: "no hay nada que recordarle hoy" };
  }

  return { enviar: true, motivos };
}

export function asuntoDe(motivos: Motivo[]): string {
  if (motivos.includes("entrenar") && motivos.includes("foto")) {
    return "Hoy te toca entrenar (y sacarte fotos)";
  }
  if (motivos.includes("entrenar")) return "Hoy te toca entrenar";
  return "Hace rato que no te sacas fotos";
}
