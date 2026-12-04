import { describe, expect, it } from 'vitest';
import { formatInstantInAppTimeZone } from '@/lib/app-timezone';

describe('formatInstantInAppTimeZone', () => {
  it('converte um instante para o horário de Manaus', () => {
    expect(formatInstantInAppTimeZone('2026-12-03T18:00:00.000Z')).toBe(
      '03/12/2026 14:00',
    );
  });

  it('devolve null para valor inválido', () => {
    expect(formatInstantInAppTimeZone('ontem')).toBeNull();
  });
});
