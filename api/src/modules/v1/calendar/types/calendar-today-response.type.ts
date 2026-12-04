export interface CalendarTodayResponse {
  /** Today's date at the hotel, `AAAA-MM-DD`. */
  today: string;
  /** IANA time zone the hotel's days are counted in. */
  timeZone: string;
}
