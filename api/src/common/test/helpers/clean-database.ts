import type { TestApp } from './create-test-app';

/** Deletes the domain tables in FK order; kennels, the initial daily rate and the migration's species stay. */
export async function cleanDatabase({ prisma }: TestApp) {
  await prisma.reservationPet.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.healthRecord.deleteMany();
  await prisma.pet.deleteMany();
  await prisma.owner.deleteMany();
  await prisma.species.deleteMany({
    where: { name: { notIn: ['Cachorro', 'Gato', 'Outro'] } },
  });
  await prisma.kennel.updateMany({ data: { active: true } });

  const initialRate = await prisma.dailyRate.findFirst({
    orderBy: { createdAt: 'asc' },
  });
  if (initialRate)
    await prisma.dailyRate.deleteMany({
      where: { id: { not: initialRate.id } },
    });
}
