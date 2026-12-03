import { formatInstantInAppTimeZone } from '@/lib/app-timezone';

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

// Datas de calendário não passam por `new Date()`: "2026-12-10" viraria 09/12 à noite em Manaus.
export function formatDateBR(value: string | null | undefined): string {
  if (!value) return '-';

  const dateOnly = DATE_ONLY.exec(value);
  if (dateOnly) return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]}`;

  return formatInstantInAppTimeZone(value)?.slice(0, 10) ?? value;
}

export function formatDateTimeBR(value: string | null | undefined): string {
  if (!value) return '-';
  return formatInstantInAppTimeZone(value) ?? value;
}

export function formatCurrencyBR(value: string | number): string {
  return currencyFormatter.format(Number(value));
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}
