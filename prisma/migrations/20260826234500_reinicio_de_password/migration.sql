-- AlterTable
ALTER TABLE "User" ADD COLUMN     "tokenReinicio" TEXT,
ADD COLUMN     "tokenReinicioExpira" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "User_tokenReinicio_key" ON "User"("tokenReinicio");
