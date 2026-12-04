import { fromCents, toCents } from '@/utils/functions/money.function';

describe('money', () => {
  it('converte string decimal em centavos sem ponto flutuante', () => {
    expect(toCents('70.00')).toBe(7000);
    expect(toCents('0.1')).toBe(10);
    expect(toCents('350')).toBe(35000);
  });

  it('volta para string decimal com duas casas', () => {
    expect(fromCents(35000)).toBe('350.00');
    expect(fromCents(5)).toBe('0.05');
  });

  it('5 diárias de R$ 70,00 dão exatamente R$ 350,00', () => {
    expect(fromCents(toCents('70.00') * 5)).toBe('350.00');
  });
});
