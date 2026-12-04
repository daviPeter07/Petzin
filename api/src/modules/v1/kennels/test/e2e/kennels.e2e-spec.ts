import { createAccessToken } from '@/common/test/helpers/auth-token';
import { cleanDatabase } from '@/common/test/helpers/clean-database';
import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';
import { speciesIds } from '@/common/test/helpers/species';
import {
  shiftDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';

type Kennel = { id: string; number: number; status: string; active: boolean };

describe('Canis e diária (e2e)', () => {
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

  async function guest(name: string) {
    const { body: owner } = await api('post', '/owners').send({
      name,
      phone: '11999999999',
    });
    const { body: pet } = await api('post', '/pets').send({
      ownerId: owner.id,
      name,
      speciesId: species.DOG,
    });
    return { ownerId: owner.id as string, petIds: [pet.id as string] };
  }

  const kennels = async () =>
    (await api('get', '/kennels').expect(200)).body as Kennel[];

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

  it('lista os 15 canis com a ocupação de hoje e a próxima estadia', async () => {
    const rex = await guest('Rex');
    await api('post', '/reservations')
      .send({ ...rex, checkIn: today, checkOut: day(3) })
      .expect(201);
    await api('post', '/reservations')
      .send({ ...rex, checkIn: day(5), checkOut: day(7) })
      .expect(201);

    const list = await kennels();
    expect(list).toHaveLength(15);
    expect(list[0]).toMatchObject({
      number: 1,
      status: 'OCCUPIED',
      currentStay: { checkIn: today, pets: [{ name: 'Rex' }] },
      nextStay: { checkIn: day(5) },
      upcomingStays: 2,
    });
    expect(list[1]).toMatchObject({
      number: 2,
      status: 'FREE',
      currentStay: null,
    });
  });

  it('não desativa canil com reserva por vir; sem reserva, desativa e sai da escolha', async () => {
    const rex = await guest('Rex');
    const thor = await guest('Thor');
    await api('post', '/reservations')
      .send({ ...rex, checkIn: day(5), checkOut: day(7) })
      .expect(201);
    const [first, second] = await kennels();

    const blocked = await api('patch', `/kennels/${first.id}`)
      .send({ active: false })
      .expect(409);
    expect(blocked.body.code).toBe('KENNEL_HAS_RESERVATIONS');

    const { body } = await api('patch', `/kennels/${second.id}`)
      .send({ active: false })
      .expect(200);
    expect(body).toMatchObject({
      number: 2,
      active: false,
      status: 'INACTIVE',
    });

    const { body: booked } = await api('post', '/reservations')
      .send({ ...thor, checkIn: day(5), checkOut: day(7) })
      .expect(201);
    expect(booked.kennel.number).toBe(3);

    await api('patch', `/kennels/${second.id}`)
      .send({ active: true })
      .expect(200);
    await api('patch', `/kennels/${second.id}`)
      .send({ active: 'não' })
      .expect(400);
  });

  it('nova diária vale para reservas novas; as antigas mantêm a delas', async () => {
    const rex = await guest('Rex');
    const thor = await guest('Thor');
    const { body: before } = await api('post', '/reservations')
      .send({ ...rex, checkIn: day(5), checkOut: day(7) })
      .expect(201);

    expect(
      (await api('get', '/daily-rates/current').expect(200)).body.amount,
    ).toBe('70.00');

    const { body: rate } = await api('post', '/daily-rates')
      .send({ amount: '75.5' })
      .expect(201);
    expect(rate).toMatchObject({ amount: '75.50', current: true });

    const { body: after } = await api('post', '/reservations')
      .send({ ...thor, checkIn: day(5), checkOut: day(7) })
      .expect(201);
    expect(after).toMatchObject({ dailyRate: '75.50', total: '151.00' });

    const { body: kept } = await api(
      'get',
      `/reservations/${before.id}`,
    ).expect(200);
    expect(kept).toMatchObject({ dailyRate: '70.00', total: '140.00' });

    const { body: history } = await api('get', '/daily-rates').expect(200);
    expect(
      history.data.map((r: { amount: string; current: boolean }) => [
        r.amount,
        r.current,
      ]),
    ).toEqual([
      ['75.50', true],
      ['70.00', false],
    ]);
  });

  it('recusa diária igual à atual, zero ou fora do formato', async () => {
    const same = await api('post', '/daily-rates')
      .send({ amount: '70.00' })
      .expect(422);
    expect(same.body.code).toBe('DAILY_RATE_UNCHANGED');

    await api('post', '/daily-rates').send({ amount: '0' }).expect(422);
    await api('post', '/daily-rates').send({ amount: '75,00' }).expect(400);
    await api('post', '/daily-rates').send({ amount: 75 }).expect(400);
    await api('post', '/daily-rates').send({ amount: '75.123' }).expect(400);
  });
});
