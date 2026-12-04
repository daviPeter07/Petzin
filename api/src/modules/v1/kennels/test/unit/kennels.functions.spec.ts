import {
  kennelStatus,
  splitStays,
} from '@/modules/v1/kennels/kennels.functions';

const TODAY = '2026-12-04';

describe('splitStays', () => {
  it('separa a estadia de hoje da próxima', () => {
    const now = { checkIn: '2026-12-02', checkOut: '2026-12-06' };
    const next = { checkIn: '2026-12-10', checkOut: '2026-12-12' };
    expect(splitStays([next, now], TODAY)).toEqual({ current: now, next });
  });

  it('quem entra hoje já ocupa; quem sai hoje não ocupa mais', () => {
    const arriving = { checkIn: TODAY, checkOut: '2026-12-08' };
    expect(splitStays([arriving], TODAY).current).toBe(arriving);
    expect(
      splitStays([{ checkIn: '2026-12-01', checkOut: TODAY }], TODAY).current,
    ).toBeNull();
  });
});

describe('kennelStatus', () => {
  it('ocupado vence inativo: o hóspede ainda está lá', () => {
    expect(kennelStatus(false, true)).toBe('OCCUPIED');
    expect(kennelStatus(true, false)).toBe('FREE');
    expect(kennelStatus(false, false)).toBe('INACTIVE');
  });
});
