import { describe, expect, it } from 'vitest';
import { toOwnerPayload } from '@/app/(app)/owners/utils/functions';
import { ownerFormSchema } from '@/app/(app)/owners/utils/schemas';

describe('ownerFormSchema', () => {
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

  it('envia só os dígitos do telefone', () => {
    expect(
      toOwnerPayload({ name: ' Carlos ', phone: '(92) 99123-4567' }),
    ).toEqual({
      name: 'Carlos',
      phone: '92991234567',
    });
  });
});
