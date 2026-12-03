import { localPhoneDigits } from '@/utils/phone';

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatPhoneInput(value: string): string {
  const digits = localPhoneDigits(value).slice(0, 11);

  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatPhoneDisplay(phone: string | null | undefined): string {
  return phone?.trim() ? formatPhoneInput(phone) : '-';
}

// A máscara trabalha em centavos inteiros: cada dígito digitado entra pela direita.
export function formatCurrencyInput(value: string): string {
  const digits = onlyDigits(value).replace(/^0+/, '');
  if (!digits) return '';
  return currencyFormatter.format(Number(digits) / 100);
}

export function parseCurrencyInput(value: string): string {
  const cents = onlyDigits(value).replace(/^0+/, '').padStart(3, '0');
  return `${cents.slice(0, -2)}.${cents.slice(-2)}`;
}

export function toMoneyInput(decimal: string | null | undefined): string {
  if (!decimal) return '';
  const [units, fraction = ''] = decimal.split('.');
  return formatCurrencyInput(`${units}${fraction.padEnd(2, '0').slice(0, 2)}`);
}
