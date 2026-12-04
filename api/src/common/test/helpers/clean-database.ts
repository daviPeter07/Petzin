import type { TestApp } from './create-test-app';

/** Deletes the domain tables in FK order; kennels and daily rates are fixed data and stay. */
export async function cleanDatabase({ prisma }: TestApp) {
  await prisma.reservationPet.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.healthRecord.deleteMany();
  await prisma.pet.deleteMany();
  await prisma.owner.deleteMany();
  await prisma.kennel.updateMany({ data: { active: true } });
}
