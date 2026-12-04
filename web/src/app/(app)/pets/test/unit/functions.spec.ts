import { describe, expect, it } from 'vitest';
import {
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
        species: 'DOG',
        breed: '  ',
        ownerId: 'o1',
      }),
    ).toEqual({ name: 'Rex', species: 'DOG', breed: null, ownerId: 'o1' });
  });

  it('aberto pela página do tutor, já vem com ele escolhido', () => {
    expect(toPetFormValues(undefined, 'o1').ownerId).toBe('o1');
  });

  it('exige espécie e tutor da lista', () => {
    const result = petFormSchema.safeParse({
      name: 'Rex',
      species: '',
      breed: '',
      ownerId: '',
    });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
      'species',
      'ownerId',
    ]);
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
