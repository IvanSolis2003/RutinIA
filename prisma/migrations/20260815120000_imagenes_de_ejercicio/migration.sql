-- AlterTable
ALTER TABLE "Exercise" ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "wgerId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Exercise_wgerId_key" ON "Exercise"("wgerId");
