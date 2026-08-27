-- Borrar una cuenta era imposible: todas las claves foraneas estaban en
-- RESTRICT. Se reemplazan por CASCADE en lo que cuelga del usuario.

-- DropForeignKey
ALTER TABLE "UserEquipment" DROP CONSTRAINT "UserEquipment_userId_fkey";
ALTER TABLE "Routine" DROP CONSTRAINT "Routine_userId_fkey";
ALTER TABLE "RoutineExercise" DROP CONSTRAINT "RoutineExercise_routineId_fkey";
ALTER TABLE "WorkoutSession" DROP CONSTRAINT "WorkoutSession_userId_fkey";
ALTER TABLE "WorkoutSession" DROP CONSTRAINT "WorkoutSession_routineId_fkey";
ALTER TABLE "ExerciseLog" DROP CONSTRAINT "ExerciseLog_sessionId_fkey";
ALTER TABLE "ProgressPhoto" DROP CONSTRAINT "ProgressPhoto_userId_fkey";
ALTER TABLE "AssistantConversation" DROP CONSTRAINT "AssistantConversation_userId_fkey";

-- AddForeignKey
ALTER TABLE "UserEquipment" ADD CONSTRAINT "UserEquipment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Routine" ADD CONSTRAINT "Routine_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RoutineExercise" ADD CONSTRAINT "RoutineExercise_routineId_fkey" FOREIGN KEY ("routineId") REFERENCES "Routine"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WorkoutSession" ADD CONSTRAINT "WorkoutSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ExerciseLog" ADD CONSTRAINT "ExerciseLog_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "WorkoutSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProgressPhoto" ADD CONSTRAINT "ProgressPhoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssistantConversation" ADD CONSTRAINT "AssistantConversation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- NO ACTION en vez de RESTRICT: sigue impidiendo borrar una rutina que tiene
-- sesiones, pero se difiere al final de la sentencia, asi el borrado de un
-- usuario puede llevarse rutinas y sesiones en la misma operacion.
ALTER TABLE "WorkoutSession" ADD CONSTRAINT "WorkoutSession_routineId_fkey" FOREIGN KEY ("routineId") REFERENCES "Routine"("id") ON DELETE NO ACTION ON UPDATE CASCADE;
