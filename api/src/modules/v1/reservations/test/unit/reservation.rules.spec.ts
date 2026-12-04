import {
  checkPeriod,
  checkPetGroup,
  nightsBetween,
} from '@/modules/v1/reservations/reservation.rules';

const TODAY = '2026-12-04';

/** The stable error code a rule throws, or undefined when it passes. */
function codeOf(rule: () => unknown): string | undefined {
  try {
    rule();
    return undefined;
  } catch (error) {
    return (error as { code?: string }).code;
  }
}

describe('nightsBetween', () => {
  it('conta noites: entrada dia 10 e saída dia 15 são 5 diárias', () => {
    expect(nightsBetween('2026-12-10', '2026-12-15')).toBe(5);
  });

  it('atravessa a virada do ano', () => {
    expect(nightsBetween('2026-12-30', '2027-01-02')).toBe(3);
  });
});

describe('checkPeriod', () => {
  it('aceita entrada hoje', () => {
    expect(checkPeriod(TODAY, '2026-12-05', TODAY)).toBe(1);
  });

  it.each([
    ['2026-12-10', '2026-12-10', 'CHECK_OUT_NOT_AFTER_CHECK_IN'],
    ['2026-12-03', '2026-12-05', 'CHECK_IN_IN_PAST'],
    ['2027-12-06', '2027-12-08', 'CHECK_IN_TOO_FAR'],
    ['2026-12-10', '2027-03-11', 'STAY_TOO_LONG'],
  ])('%s → %s é recusado com %s', (checkIn, checkOut, code) => {
    expect(codeOf(() => checkPeriod(checkIn, checkOut, TODAY))).toBe(code);
  });

  it('90 diárias é o limite exato', () => {
    expect(checkPeriod('2026-12-10', '2027-03-10', TODAY)).toBe(90);
  });
});

describe('checkPetGroup', () => {
  const rex = {
    id: 'rex',
    name: 'Rex',
    ownerId: 'carlos',
    species: { canShareKennel: true },
  };
  const mel = {
    id: 'mel',
    name: 'Mel',
    ownerId: 'carlos',
    species: { canShareKennel: true },
  };
  const luna = {
    id: 'luna',
    name: 'Luna',
    ownerId: 'carlos',
    species: { canShareKennel: false },
  };

  it('um pet de qualquer espécie ou dois cachorros do tutor', () => {
    expect(codeOf(() => checkPetGroup([luna], 'carlos'))).toBeUndefined();
    expect(codeOf(() => checkPetGroup([rex, mel], 'carlos'))).toBeUndefined();
  });

  it('gato não divide canil', () => {
    expect(codeOf(() => checkPetGroup([rex, luna], 'carlos'))).toBe(
      'ONLY_DOGS_SHARE_KENNEL',
    );
  });

  it('pet de outro tutor é recusado', () => {
    expect(
      codeOf(() => checkPetGroup([{ ...mel, ownerId: 'ana' }], 'carlos')),
    ).toBe('PETS_FROM_ANOTHER_OWNER');
  });
});
