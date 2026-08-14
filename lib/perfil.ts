import { prisma } from "./prisma";

export async function tieneEquipamiento(userId: string): Promise<boolean> {
  const cuantos = await prisma.userEquipment.count({ where: { userId } });
  return cuantos > 0;
}
