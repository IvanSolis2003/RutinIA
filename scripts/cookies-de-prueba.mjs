// Sustituto de next/headers para correr server actions fuera de Next.
// Guarda las cookies en memoria, asi se puede comprobar que una accion
// realmente crea o borra la sesion.
const almacen = new Map();

export function cookies() {
  return {
    get: (nombre) => (almacen.has(nombre) ? { name: nombre, value: almacen.get(nombre) } : undefined),
    set: (nombre, valor) => { almacen.set(nombre, valor); },
    delete: (nombre) => { almacen.delete(nombre); },
  };
}

export function leerAlmacen() {
  return Object.fromEntries(almacen);
}

export function limpiarAlmacen() {
  almacen.clear();
}

// Sustituto de headers(): las acciones lo usan para sacar la IP del cliente.
let cabeceras = new Map();

export function headers() {
  return {
    get: (nombre) => cabeceras.get(nombre.toLowerCase()) ?? null,
  };
}

export function ponerCabecera(nombre, valor) {
  cabeceras.set(nombre.toLowerCase(), valor);
}

export function limpiarCabeceras() {
  cabeceras = new Map();
}
