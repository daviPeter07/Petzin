import { SPECIES_SELECT } from '../species/species.constants';

export const RESERVATION_ERROR_CODES = {
  CHECK_OUT_NOT_AFTER_CHECK_IN: 'CHECK_OUT_NOT_AFTER_CHECK_IN',
  CHECK_IN_IN_PAST: 'CHECK_IN_IN_PAST',
  CHECK_IN_TOO_FAR: 'CHECK_IN_TOO_FAR',
  STAY_TOO_LONG: 'STAY_TOO_LONG',
  PETS_FROM_ANOTHER_OWNER: 'PETS_FROM_ANOTHER_OWNER',
  ONLY_DOGS_SHARE_KENNEL: 'ONLY_DOGS_SHARE_KENNEL',
  PET_ALREADY_BOOKED: 'PET_ALREADY_BOOKED',
  HOTEL_FULL: 'HOTEL_FULL',
  SCHEDULE_BUSY: 'SCHEDULE_BUSY',
  NO_DAILY_RATE: 'NO_DAILY_RATE',
  RESERVATION_ALREADY_CANCELLED: 'RESERVATION_ALREADY_CANCELLED',
  RESERVATION_ALREADY_STARTED: 'RESERVATION_ALREADY_STARTED',
} as const;

export const RESERVATION_LIMITS = {
  maxNights: 90,
  maxDaysAhead: 365,
  maxPets: 2,
} as const;

/**
 * One queue for every schedule decision: with 15 kennels it costs milliseconds and
 * makes "check free kennel, then write" impossible to interleave.
 */
export const SCHEDULE_LOCK_KEY = 7_001_001;
export const SCHEDULE_LOCK_TIMEOUT = '5s';

/** What people see: a confirmed stay is upcoming, in progress or completed depending on today. */
export const RESERVATION_STAGES = [
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
] as const;
export type ReservationStage = (typeof RESERVATION_STAGES)[number];

/** Listing filter: a stage, or ACTIVE for every reservation that wasn't cancelled. */
export const RESERVATION_STATUS_FILTERS = [
  ...RESERVATION_STAGES,
  'ACTIVE',
] as const;
export type ReservationStatusFilter =
  (typeof RESERVATION_STATUS_FILTERS)[number];

export const RESERVATION_SORT_KEYS = [
  'code',
  'checkIn',
  'checkOut',
  'total',
] as const;
export type ReservationSortKey = (typeof RESERVATION_SORT_KEYS)[number];

export const RESERVATION_SELECT = {
  id: true,
  code: true,
  status: true,
  checkIn: true,
  checkOut: true,
  nights: true,
  dailyRate: true,
  totalAmount: true,
  cancelledAt: true,
  createdAt: true,
  kennel: { select: { id: true, number: true } },
  owner: { select: { id: true, name: true, phone: true } },
  pets: {
    orderBy: { slot: 'asc' },
    select: {
      pet: {
        select: {
          id: true,
          name: true,
          species: { select: SPECIES_SELECT },
          breed: true,
          photoKey: true,
        },
      },
    },
  },
} as const;
