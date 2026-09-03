-- Referencia separada para el recordatorio de foto: sin ella, una cuenta que
-- nunca sube fotos quedaba comparada para siempre contra su fecha de
-- creacion, que no se mueve, y recibia el correo todos los dias.
ALTER TABLE "User" ADD COLUMN "ultimoRecordatorioFoto" TIMESTAMP(3);
