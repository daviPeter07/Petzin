import type { TestApp } from './create-test-app';

const NAMES = { DOG: 'Cachorro', CAT: 'Gato', OTHER: 'Outro' } as const;

/** Ids of the species the migration creates, by the old codes the tests read best with. */
export async function speciesIds({ prisma }: TestApp) {
  const species = await prisma.species.findMany({
    where: { name: { in: Object.values(NAMES) } },
    select: { id: true, name: true },
  });
  const id = (name: string) => species.find((item) => item.name === name)!.id;
  return { DOG: id(NAMES.DOG), CAT: id(NAMES.CAT), OTHER: id(NAMES.OTHER) };
}
