import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { todayInTimeZone } from '@/utils/functions/calendar-date.function';
import type { CalendarTodayResponse } from './types/calendar-today-response.type';

@Injectable()
export class CalendarService {
  constructor(private readonly configService: ConfigService) {}

  today(now = new Date()): CalendarTodayResponse {
    const timeZone = this.configService.getOrThrow<string>('hotelTimeZone');
    return { today: todayInTimeZone(timeZone, now), timeZone };
  }
}
