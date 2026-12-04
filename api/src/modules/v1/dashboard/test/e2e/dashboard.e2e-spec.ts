import { createAccessToken } from '@/common/test/helpers/auth-token';
import { cleanDatabase } from '@/common/test/helpers/clean-database';
import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';
import { speciesIds } from '@/common/test/helpers/species';
import {
  shiftDate,
  toDbDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';

describe('Painel (e2e)', () => {
  let testApp: TestApp;
  let token: string;
  let species: Awaited<ReturnType<typeof speciesIds>>;
  const today = todayInTimeZone('America/Manaus');
  const day = (offset: number) => shiftDate(today, offset);

  const api = (method: 'get' | 'post' | 'patch', url: string) =>
    testApp
      .api()
      [method](`/api/v1${url}`)
      .set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    testApp = await createTestApp();
    token = await createAccessToken(testApp);
    species = await speciesIds(testApp);
  });

  beforeEach(() => cleanDatabase(testApp));

  afterAll(async () => {
    await cleanDatabase(testApp);
    await testApp.close();
  });

  /** Past stays can't be booked through the API, so they are written straight to the database. */
  async function pastStay(
    ownerId: string,
    petId: string,
    kennelNumber: number,
    checkIn: string,
    nights: number,
  ) {
    const kennel = await testApp.prisma.kennel.findUniqueOrThrow({
      where: { number: kennelNumber },
    });
    const reservation = await testApp.prisma.reservation.create({
      data: {
        ownerId,
        kennelId: kennel.id,
        checkIn: toDbDate(checkIn),
        checkOut: toDbDate(shiftDate(checkIn, nights)),
        nights,
        dailyRate: '70.00',
        totalAmount: (70 * nights).toFixed(2),
      },
    });
    await testApp.prisma.reservationPet.create({
      data: {
        reservationId: reservation.id,
        petId,
        ownerId,
        slot: 1,
        checkIn: reservation.checkIn,
        checkOut: reservation.checkOut,
        status: 'CONFIRMED',
      },
    });
  }

  it('sem reservas, tudo zerado e os gráficos vazios', async () => {
    const { body } = await api('get', '/dashboard').expect(200);
    expect(body).toMatchObject({
      revenue: { current: '0.00', previous: '0.00' },
      reservations: { current: 0, previous: 0 },
      revenueByDay: [],
      reservationsByMonth: [],
      staysBySpecies: [],
      occupancy: { occupied: 0, free: 15, inactive: 0 },
    });
  });

  it('compara com o período anterior e mostra o dia, a ocupação e as espécies', async () => {
    const { body: carlos } = await api('post', '/owners').send({
      name: 'Carlos',
      phone: '11999999999',
    });
    const carlosId = carlos.id as string;
    const pet = async (name: string, code: keyof typeof species) =>
      (
        await api('post', '/pets').send({
          ownerId: carlos.id,
          name,
          speciesId: species[code],
        })
      ).body.id as string;
    const rex = await pet('Rex', 'DOG');
    const mel = await pet('Mel', 'DOG');
    const luna = await pet('Luna', 'CAT');

    await pastStay(carlosId, luna, 2, day(-3), 2); // current period: R$ 140,00
    await pastStay(carlosId, rex, 3, day(-10), 2); // previous 7 days: R$ 140,00
    await api('post', '/reservations')
      .send({
        ownerId: carlos.id,
        petIds: [rex, mel],
        checkIn: today,
        checkOut: day(2),
      })
      .expect(201); // today: R$ 140,00 and 2 pets arriving
    const { body: cancelled } = await api('post', '/reservations')
      .send({
        ownerId: carlos.id,
        petIds: [luna],
        checkIn: day(5),
        checkOut: day(6),
      })
      .expect(201);
    await api('patch', `/reservations/${cancelled.id}/cancel`).expect(200);
    await api(
      'patch',
      `/kennels/${(await testApp.prisma.kennel.findUniqueOrThrow({ where: { number: 15 } })).id}`,
    )
      .send({ active: false })
      .expect(200);

    const { body } = await api('get', '/dashboard?period=7').expect(200);

    expect(body.revenue).toEqual({ current: '280.00', previous: '140.00' });
    expect(body.reservations).toEqual({ current: 2, previous: 1 });
    expect(body).toMatchObject({ checkInsToday: 2, checkOutsToday: 0 });
    expect(body.revenueByDay).toHaveLength(7);
    expect(body.revenueByDay.at(-1)).toEqual({
      date: today,
      revenue: '140.00',
    });
    expect(body.occupancy).toEqual({ occupied: 1, free: 13, inactive: 1 });
    expect(body.staysBySpecies).toEqual([
      { species: { id: species.DOG, name: 'Cachorro' }, stays: 2 },
      { species: { id: species.CAT, name: 'Gato' }, stays: 1 },
    ]);
    expect(body.reservationsByMonth).toHaveLength(6);
    expect(body.comparison).toEqual({
      current: { from: day(-6), to: today },
      previous: { from: day(-13), to: day(-7) },
    });

    const { body: all } = await api('get', '/dashboard?period=all').expect(200);
    expect(all.comparison).toEqual({
      current: { from: day(-10), to: today },
      previous: null,
    });
    expect(all.revenue).toEqual({ current: '420.00', previous: null });
    expect(all.reservations).toEqual({ current: 3, previous: null });
    expect(all.revenueByDay).toHaveLength(11);

    await api('get', '/dashboard?period=15').expect(400);
  });
});
