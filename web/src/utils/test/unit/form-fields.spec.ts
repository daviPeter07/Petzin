import { describe, expect, it } from 'vitest';
import {
  formatCurrencyInput,
  formatPhoneDisplay,
  formatPhoneInput,
  parseCurrencyInput,
  toMoneyInput,
} from '@/utils/form-fields';

describe('formatPhoneInput', () => {
  it('aplica a máscara enquanto a pessoa digita', () => {
    expect(formatPhoneInput('92')).toBe('92');
    expect(formatPhoneInput('929912')).toBe('(92) 9912');
    expect(formatPhoneInput('9231234567')).toBe('(92) 3123-4567');
    expect(formatPhoneInput('92991234567')).toBe('(92) 99123-4567');
  });

  it('ignora dígitos além do celular', () => {
    expect(formatPhoneInput('929912345678')).toBe('(92) 99123-4567');
  });
});

describe('formatPhoneDisplay', () => {
  it('mostra traço sem telefone', () => {
    expect(formatPhoneDisplay('')).toBe('-');
    expect(formatPhoneDisplay('11999999999')).toBe('(11) 99999-9999');
  });
});

describe('máscara de dinheiro', () => {
  it('trata os dígitos como centavos', () => {
    expect(formatCurrencyInput('7000')).toBe('R$ 70,00');
    expect(formatCurrencyInput('R$ 70,005')).toBe('R$ 700,05');
    expect(formatCurrencyInput('')).toBe('');
  });

  it('devolve a string decimal que a API espera, sem float', () => {
    expect(parseCurrencyInput('R$ 70,00')).toBe('70.00');
    expect(parseCurrencyInput('R$ 0,05')).toBe('0.05');
    expect(parseCurrencyInput('R$ 1.234,56')).toBe('1234.56');
    expect(parseCurrencyInput('')).toBe('0.00');
  });

  it('converte a string decimal da API de volta para o campo', () => {
    expect(toMoneyInput('70.00')).toBe('R$ 70,00');
    expect(toMoneyInput('19.9')).toBe('R$ 19,90');
    expect(toMoneyInput(null)).toBe('');
  });
});
