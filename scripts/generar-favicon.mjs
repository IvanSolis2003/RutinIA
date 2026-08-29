// Envuelve un PNG en un contenedor ICO. El formato admite PNG dentro desde
// Vista, asi que no hace falta reescalar ni una libreria de imagenes.
import { readFileSync, writeFileSync } from "node:fs";

const ORIGEN = "public/logo-icon.png";
const DESTINO = "app/favicon.ico";

const png = readFileSync(ORIGEN);

if (png.readUInt32BE(0) !== 0x89504e47) {
  throw new Error(`${ORIGEN} no es un PNG`);
}

const ancho = png.readUInt32BE(16);
const alto = png.readUInt32BE(20);

if (ancho > 256 || alto > 256) {
  throw new Error(`el icono mide ${ancho}x${alto}; el formato ICO admite hasta 256`);
}

const cabecera = Buffer.alloc(6);
cabecera.writeUInt16LE(0, 0); // reservado
cabecera.writeUInt16LE(1, 2); // 1 = icono
cabecera.writeUInt16LE(1, 4); // una sola imagen

const entrada = Buffer.alloc(16);
entrada.writeUInt8(ancho === 256 ? 0 : ancho, 0);
entrada.writeUInt8(alto === 256 ? 0 : alto, 1);
entrada.writeUInt8(0, 2); // paleta
entrada.writeUInt8(0, 3); // reservado
entrada.writeUInt16LE(1, 4); // planos
entrada.writeUInt16LE(32, 6); // bits por pixel
entrada.writeUInt32LE(png.length, 8);
entrada.writeUInt32LE(cabecera.length + entrada.length, 12);

writeFileSync(DESTINO, Buffer.concat([cabecera, entrada, png]));

console.log(`${DESTINO}: ${ancho}x${alto}, ${Math.round((cabecera.length + entrada.length + png.length) / 1024)} KB`);
