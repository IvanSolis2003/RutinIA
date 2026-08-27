-- Los dias de entrenamiento se deducian del nivel de experiencia. Ahora los
-- elige la persona. Vacio significa "seguir deduciendolos", asi que las
-- cuentas que ya existen no cambian de comportamiento.
ALTER TABLE "User" ADD COLUMN "diasEntrenamiento" INTEGER[] DEFAULT ARRAY[]::INTEGER[];
