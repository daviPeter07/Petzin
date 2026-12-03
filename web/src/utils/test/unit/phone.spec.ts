import { describe, expect, it } from 'vitest';
import { localPhoneDigits, whatsAppUrl } from '@/utils/phone';

describe('whatsAppUrl', () => {
  it('abre o WhatsApp de um número com DDD', () => {
    expect(whatsAppUrl('(92) 99123-4567')).toBe('https://wa.me/5592991234567');
    expect(whatsAppUrl('(92) 3123-4567')).toBe('https://wa.me/559231234567');
    expect(whatsAppUrl('+55 92 99123-4567')).toBe(
      'https://wa.me/5592991234567',
    );
    expect(whatsAppUrl('092 99123-4567')).toBe('https://wa.me/5592991234567');
  });

  it('não confunde o DDD 55 com o código do país', () => {
    expect(whatsAppUrl('(55) 99123-4567')).toBe('https://wa.me/5555991234567');
  });

  it('não gera link sem DDD ou com dígitos demais', () => {
    for (const phone of [
      null,
      undefined,
      '',
      '99123-4567',
      '(00) 99123-4567',
    ]) {
      expect(whatsAppUrl(phone)).toBeNull();
    }
  });
});

describe('localPhoneDigits', () => {
  it('remove o +55 de um número colado', () => {
    expect(localPhoneDigits('+55 (92) 99123-4567')).toBe('92991234567');
    expect(localPhoneDigits('5592991234567')).toBe('92991234567');
  });
});
