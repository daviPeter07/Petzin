import {
  canCancel,
  stageOf,
} from '@/modules/v1/reservations/reservation.functions';

const TODAY = '2026-12-04';

describe('stageOf', () => {
  it.each([
    ['2026-12-05', '2026-12-08', 'CONFIRMED'],
    ['2026-12-04', '2026-12-08', 'IN_PROGRESS'],
    ['2026-12-01', '2026-12-05', 'IN_PROGRESS'],
    ['2026-12-01', '2026-12-04', 'COMPLETED'],
  ])('%s a %s está %s', (checkIn, checkOut, stage) => {
    expect(stageOf('CONFIRMED', checkIn, checkOut, TODAY)).toBe(stage);
  });

  it('cancelada continua cancelada', () => {
    expect(stageOf('CANCELLED', '2026-12-10', '2026-12-12', TODAY)).toBe(
      'CANCELLED',
    );
  });

  it('só cancela antes da entrada', () => {
    expect(canCancel('CONFIRMED')).toBe(true);
    expect(canCancel('IN_PROGRESS')).toBe(false);
  });
});
