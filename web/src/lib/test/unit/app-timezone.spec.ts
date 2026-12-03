import { describe, expect, it } from 'vitest';
import {
  formatInstantInAppTimeZone,
  todayInAppTimeZone,
} from '@/lib/app-timezone';

describe('todayInAppTimeZone', () => {
  it('usa o dia de Manaus, não o UTC', () => {
    expect(todayInAppTimeZone(new Date('2026-12-11T02:30:00Z'))).toBe(
      '2026-12-10',
    );
    expect(todayInAppTimeZone(new Date('2026-12-11T04:00:00Z'))).toBe(
      '2026-12-11',
    );
  });
});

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
