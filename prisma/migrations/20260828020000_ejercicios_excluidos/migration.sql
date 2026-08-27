-- CreateTable
CREATE TABLE "EjercicioExcluido" (
    "userId" TEXT NOT NULL,
    "exerciseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EjercicioExcluido_pkey" PRIMARY KEY ("userId","exerciseId")
);

-- CreateIndex
CREATE INDEX "EjercicioExcluido_userId_idx" ON "EjercicioExcluido"("userId");

-- AddForeignKey
ALTER TABLE "EjercicioExcluido" ADD CONSTRAINT "EjercicioExcluido_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EjercicioExcluido" ADD CONSTRAINT "EjercicioExcluido_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
