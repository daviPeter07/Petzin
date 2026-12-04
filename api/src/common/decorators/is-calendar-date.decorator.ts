import { applyDecorators } from '@nestjs/common';
import { IsISO8601, Matches } from 'class-validator';

const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** `AAAA-MM-DD` of a day that exists: 2026-02-30 is refused. */
export function IsCalendarDate() {
  return applyDecorators(
    Matches(CALENDAR_DATE, {
      message: '$property deve ser uma data no formato AAAA-MM-DD',
    }),
    IsISO8601(
      { strict: true, strictSeparator: true },
      { message: '$property deve ser uma data que existe no calendário' },
    ),
  );
}
