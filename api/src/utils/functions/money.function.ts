// Money travels as a decimal string ("350.00") and is computed in integer cents.

export function toCents(decimal: { toString(): string } | string): number {
  const [units, fraction = ''] = decimal.toString().split('.');
  const sign = units.startsWith('-') ? -1 : 1;
  const cents =
    Math.abs(Number(units)) * 100 + Number(fraction.padEnd(2, '0').slice(0, 2));
  return sign * cents;
}

export function fromCents(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const value = Math.abs(cents);
  return `${sign}${Math.trunc(value / 100)}.${String(value % 100).padStart(2, '0')}`;
}
