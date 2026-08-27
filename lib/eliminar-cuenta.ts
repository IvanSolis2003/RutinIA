import { prisma } from "./prisma";
import { cloudinary } from "./cloudinary";

export type Borrado = {
  ok: boolean;
  email: string;
  fotos: number;
  avisoDeFotos: string | null;
};

function carpetaDe(userId: string): string {
  return `rutinia/progreso/${userId}`;
}

async function borrarFotosDe(userId: string): Promise<string | null> {
  const carpeta = carpetaDe(userId);

  try {
    await cloudinary.api.delete_resources_by_prefix(carpeta);
    await cloudinary.api.delete_folder(carpeta).catch(() => undefined);
    return null;
  } catch {
    return "Las imagenes en Cloudinary no se pudieron borrar; hay que quitarlas a mano.";
  }
}

export async function eliminarCuentaDe(userId: string): Promise<Borrado | null> {
  const cuenta = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, _count: { select: { photos: true } } },
  });

  if (!cuenta) return null;

  const fotos = cuenta._count.photos;
  const avisoDeFotos = fotos > 0 ? await borrarFotosDe(userId) : null;

  // El resto cuelga del usuario con onDelete: Cascade, asi que una sola
  // sentencia se lleva equipamiento, rutinas, sesiones, logs, fotos,
  // conversaciones e intentos de sesion.
  await prisma.user.delete({ where: { id: userId } });

  return { ok: true, email: cuenta.email, fotos, avisoDeFotos };
}
