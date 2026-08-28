-- Un ejercicio pasa de ser una fila a ser una por serie. Lo ya registrado
-- queda como serie 1 con setsDone completo, que es exactamente lo que era.
ALTER TABLE "ExerciseLog" ADD COLUMN "serie" INTEGER NOT NULL DEFAULT 1;
