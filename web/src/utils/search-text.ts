export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function matchesSearch(text: string, query: string): boolean {
  const needle = normalizeSearchText(query);
  return needle !== '' && normalizeSearchText(text).includes(needle);
}
