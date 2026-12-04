import { DEFAULT_PERIOD, PERIOD_OPTIONS } from '@/constants/period';

/** `7` → `últimos 7 dias`, lowercase to fit inside a sentence. */
export function periodLabel(period: string) {
  const option =
    PERIOD_OPTIONS.find(({ value }) => value === period) ??
    PERIOD_OPTIONS.find(({ value }) => value === DEFAULT_PERIOD);

  return option!.label.toLowerCase();
}
