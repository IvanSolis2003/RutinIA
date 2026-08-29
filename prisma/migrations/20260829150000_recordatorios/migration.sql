-- Recordatorios por correo: activados por defecto, con la fecha del ultimo
-- envio para no escribirle dos veces el mismo dia.
ALTER TABLE "User" ADD COLUMN "recordatorios" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "User" ADD COLUMN "ultimoRecordatorio" TIMESTAMP(3);
