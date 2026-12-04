import {
  lastMonths,
  periodWindows,
  reservationsByMonth,
  revenueByDay,
} from '@/modules/v1/dashboard/dashboard.functions';

describe('dashboard', () => {
  it('7 dias contando hoje, e os 7 anteriores', () => {
    expect(periodWindows('2026-12-04', 7)).toEqual({
      current: { from: '2026-11-28', to: '2026-12-04' },
      previous: { from: '2026-11-21', to: '2026-11-27' },
    });
  });

  it('receita por dia preenche os dias sem estadia com zero e soma o mesmo dia', () => {
    const points = revenueByDay(
      [
        { checkIn: '2026-12-02', totalCents: 35000 },
        { checkIn: '2026-12-02', totalCents: 14000 },
      ],
      { from: '2026-12-01', to: '2026-12-03' },
    );
    expect(points).toEqual([
      { date: '2026-12-01', revenue: '0.00' },
      { date: '2026-12-02', revenue: '490.00' },
      { date: '2026-12-03', revenue: '0.00' },
    ]);
  });

  it('sem estadias, sem pontos (o front mostra o estado vazio)', () => {
    expect(revenueByDay([], { from: '2026-12-01', to: '2026-12-03' })).toEqual(
      [],
    );
    expect(reservationsByMonth([], ['2026-12'])).toEqual([]);
  });

  it('últimos meses atravessam a virada do ano', () => {
    expect(lastMonths('2026-02-15', 3)).toEqual([
      '2025-12',
      '2026-01',
      '2026-02',
    ]);
  });

  it('conta reservas por mês de entrada', () => {
    expect(
      reservationsByMonth(
        ['2026-11-30', '2026-12-01', '2026-12-04'],
        ['2026-11', '2026-12'],
      ),
    ).toEqual([
      { month: '2026-11', reservations: 1 },
      { month: '2026-12', reservations: 2 },
    ]);
  });
});
