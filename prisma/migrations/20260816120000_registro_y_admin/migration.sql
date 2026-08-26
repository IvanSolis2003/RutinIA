-- AlterTable
ALTER TABLE "User" ADD COLUMN     "aprobado" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "emailVerificado" TIMESTAMP(3),
ADD COLUMN     "esAdmin" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tokenExpira" TIMESTAMP(3),
ADD COLUMN     "tokenVerificacion" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_tokenVerificacion_key" ON "User"("tokenVerificacion");
