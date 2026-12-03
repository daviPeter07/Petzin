export const APP_TIME_ZONE = 'America/Manaus';

type DateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

function partsInAppTimeZone(date: Date): DateParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    year: value('year'),
    month: value('month'),
    day: value('day'),
    hour: value('hour'),
    minute: value('minute'),
  };
}

const pad = (value: number) => String(value).padStart(2, '0');

export function todayInAppTimeZone(reference: Date = new Date()): string {
  const { year, month, day } = partsInAppTimeZone(reference);
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function formatInstantInAppTimeZone(
  value: string | Date,
): string | null {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const { year, month, day, hour, minute } = partsInAppTimeZone(date);
  return `${pad(day)}/${pad(month)}/${year} ${pad(hour)}:${pad(minute)}`;
}
