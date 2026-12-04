import { describe, expect, it } from 'vitest';
import { toOwnerPayload } from '@/app/(app)/components/owner-form-modal/utils/functions';
import {
  ownerFormSchema,
  ownerWithPetSchema,
} from '@/app/(app)/components/owner-form-modal/utils/schemas';

const pet = { name: 'Rex', speciesId: 'dog', breed: '' };
const luna = { name: 'Luna', speciesId: 'cat', breed: 'SRD' };

describe('formulário de tutor', () => {
  it('aceita telefone com DDD, com ou sem máscara', () => {
    expect(
      ownerFormSchema.safeParse({ name: 'Carlos', phone: '(92) 99123-4567' })
        .success,
    ).toBe(true);
    expect(
      ownerFormSchema.safeParse({ name: 'Carlos', phone: '9233334444' })
        .success,
    ).toBe(true);
  });

  it('recusa telefone sem DDD', () => {
    const result = ownerFormSchema.safeParse({
      name: 'Carlos',
      phone: '99123-4567',
    });
    expect(result.error?.issues[0].message).toBe('Informe o telefone com DDD.');
  });

  it('tutor novo precisa do pet', () => {
    const result = ownerWithPetSchema.safeParse({
      name: 'Carlos',
      phone: '92991234567',
      pets: [{ name: '', speciesId: '', breed: '' }],
    });
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual([
      'pets.0.name',
      'pets.0.speciesId',
    ]);
  });

  it('envia só os dígitos do telefone e todos os pets juntos', () => {
    expect(
      toOwnerPayload(
        { name: ' Carlos ', phone: '(92) 99123-4567', pets: [pet, luna] },
        true,
      ),
    ).toEqual({
      name: 'Carlos',
      phone: '92991234567',
      pets: [
        { name: 'Rex', speciesId: 'dog', breed: null },
        { name: 'Luna', speciesId: 'cat', breed: 'SRD' },
      ],
    });
  });

  it('editando, não manda pet', () => {
    expect(
      toOwnerPayload(
        { name: 'Carlos', phone: '92991234567', pets: [pet] },
        false,
      ),
    ).not.toHaveProperty('pets');
  });
});
