// 12 dígitos começando com 55 podem ser o DDD de Santa Maria com um dígito a mais digitado.
export function localPhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
  const hasCountryCode =
    digits.startsWith('55') &&
    (digits.length === 13 || phone.trim().startsWith('+'));

  return hasCountryCode ? digits.slice(2) : digits;
}

export function whatsAppUrl(phone: string | null | undefined): string | null {
  const digits = localPhoneDigits(phone ?? '');

  return /^[1-9]{2}\d{8,9}$/.test(digits) ? `https://wa.me/55${digits}` : null;
}
