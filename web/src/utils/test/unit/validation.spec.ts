import { describe, expect, it } from 'vitest';
import { maxLengthMessage, minLengthMessage } from '@/utils/validation';

describe('mensagens de tamanho', () => {
  it('preenche o limite no texto padrão', () => {
    expect(maxLengthMessage(120)).toBe('Use no máximo 120 caracteres.');
    expect(maxLengthMessage(1000)).toBe('Use no máximo 1.000 caracteres.');
    expect(minLengthMessage(8)).toBe('Use pelo menos 8 caracteres.');
  });
});
