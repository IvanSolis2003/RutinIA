-- Nulo significa "sin limite de tiempo": las cuentas que ya existen reciben
-- la rutina completa como hasta ahora.
ALTER TABLE "User" ADD COLUMN "minutosPorSesion" INTEGER;
