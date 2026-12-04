import { describe, expect, it } from 'vitest';
import {
  petSummaryCards,
  photoProblem,
  toHealthRecordPayload,
  toPetFormValues,
  toPetPayload,
} from '@/app/(app)/pets/utils/functions';
import {
  healthRecordFormSchema,
  petFormSchema,
} from '@/app/(app)/pets/utils/schemas';

describe('formulário de pet', () => {
  it('raça em branco vai como null', () => {
    expect(
      toPetPayload({
        name: ' Rex ',
        speciesId: 'dog',
        breed: '  ',
        ownerId: 'o1',
      }),
    ).toEqual({ name: 'Rex', speciesId: 'dog', breed: null, ownerId: 'o1' });
  });

  it('aberto pela página do tutor, já vem com ele escolhido', () => {
    expect(toPetFormValues(undefined, 'o1').ownerId).toBe('o1');
  });

  it('exige espécie e tutor da lista', () => {
    const result = petFormSchema.safeParse({
      name: 'Rex',
      speciesId: '',
      breed: '',
      ownerId: '',
    });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
      'speciesId',
      'ownerId',
    ]);
  });
});

describe('petSummaryCards', () => {
  it('cada espécie vira um filtro da tabela', () => {
    const cards = petSummaryCards(
      {
        total: 5,
        bySpecies: [
          { species: { id: 'dog', name: 'Cachorro' }, pets: 3 },
          { species: { id: 'cat', name: 'Gato' }, pets: 2 },
        ],
      },
      'cat',
    );
    expect(cards.map((card) => card.href)).toEqual([
      undefined,
      '/pets?speciesId=dog',
      '/pets?speciesId=cat',
    ]);
    expect(cards[2].active).toBe(true);
  });
});

describe('registro do histórico', () => {
  it('recusa data inexistente', () => {
    const result = healthRecordFormSchema.safeParse({
      type: 'VACCINE',
      recordedOn: '2026-02-30',
      description: 'V10',
    });
    expect(result.success).toBe(false);
  });

  it('manda a descrição sem espaços nas pontas', () => {
    expect(
      toHealthRecordPayload({
        type: 'VACCINE',
        recordedOn: '2026-11-10',
        description: ' V10 ',
      }),
    ).toEqual({
      type: 'VACCINE',
      recordedOn: '2026-11-10',
      description: 'V10',
    });
  });
});

describe('photoProblem', () => {
  const file = (type: string, size: number) =>
    new File([new Uint8Array(size)], 'foto', { type });

  it('aceita JPG, PNG e WebP até 5 MB', () => {
    expect(photoProblem(file('image/jpeg', 1024))).toBeNull();
    expect(photoProblem(file('image/webp', 5 * 1024 * 1024))).toBeNull();
  });

  it('recusa outros formatos e arquivos grandes antes de enviar', () => {
    expect(photoProblem(file('image/gif', 1024))).toBe(
      'Envie uma foto em JPG, PNG ou WebP.',
    );
    expect(photoProblem(file('image/png', 5 * 1024 * 1024 + 1))).toBe(
      'A foto pode ter no máximo 5 MB.',
    );
  });
});
