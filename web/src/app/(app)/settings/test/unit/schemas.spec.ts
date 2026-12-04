import { describe, expect, it } from 'vitest';
import { toDailyRatePayload } from '@/app/(app)/settings/utils/functions';
import { dailyRateFormSchema } from '@/app/(app)/settings/utils/schemas';

describe('diária', () => {
  it('o valor mascarado vai para a API como string decimal', () => {
    expect(toDailyRatePayload({ amount: 'R$ 75,50' })).toEqual({
      amount: '75.50',
    });
    expect(toDailyRatePayload({ amount: 'R$ 1.200,00' })).toEqual({
      amount: '1200.00',
    });
  });

  it('recusa vazio e zero', () => {
    expect(dailyRateFormSchema.safeParse({ amount: '' }).success).toBe(false);
    expect(
      dailyRateFormSchema.safeParse({ amount: 'R$ 0,00' }).error?.issues[0]
        .message,
    ).toBe('Informe um valor maior que zero.');
  });
});
