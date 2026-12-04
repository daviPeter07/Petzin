import { createAccessToken } from '@/common/test/helpers/auth-token';
import { cleanDatabase } from '@/common/test/helpers/clean-database';
import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';
import { speciesIds } from '@/common/test/helpers/species';
import {
  shiftDate,
  toDbDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';

describe('Reservas (e2e)', () => {
  let testApp: TestApp;
  let token: string;
  let species: Awaited<ReturnType<typeof speciesIds>>;
  const today = todayInTimeZone('America/Manaus');
  const day = (offset: number) => shiftDate(today, offset);

  const api = (method: 'get' | 'post' | 'patch' | 'delete', url: string) =>
    testApp
      .api()
      [method](`/api/v1${url}`)
      .set('Authorization', `Bearer ${token}`);

  async function owner(name = 'Carlos') {
    const { body } = await api('post', '/owners')
      .send({ name, phone: '11999999999' })
      .expect(201);
    return body.id as string;
  }

  async function pet(
    ownerId: string,
    name: string,
    code: keyof typeof species = 'DOG',
  ) {
    const { body } = await api('post', '/pets')
      .send({ ownerId, name, speciesId: species[code] })
      .expect(201);
    return body.id as string;
  }

  const book = (
    ownerId: string,
    petIds: string[],
    checkIn: string,
    checkOut: string,
  ) =>
    api('post', '/reservations').send({ ownerId, petIds, checkIn, checkOut });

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

  it('Rex e Bolinha do Carlos: canil 1, 5 diárias, R$ 350,00', async () => {
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    const bolinha = await pet(carlos, 'Bolinha');

    const { body } = await book(
      carlos,
      [rex, bolinha],
      day(10),
      day(15),
    ).expect(201);

    expect(body).toMatchObject({
      status: 'CONFIRMED',
      canCancel: true,
      nights: 5,
      dailyRate: '70.00',
      total: '350.00',
      kennel: { number: 1 },
      owner: { id: carlos },
    });
    expect(body.pets.map((p: { name: string }) => p.name)).toEqual([
      'Rex',
      'Bolinha',
    ]);
  });

  it('a saída de um é a entrada do outro no mesmo canil', async () => {
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    const thor = await pet(carlos, 'Thor');

    await book(carlos, [rex], day(10), day(15)).expect(201);
    const { body } = await book(carlos, [thor], day(15), day(17)).expect(201);
    expect(body.kennel.number).toBe(1);
  });

  it('pet em reserva sobreposta é 409; gato dividindo canil é 422', async () => {
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    const luna = await pet(carlos, 'Luna', 'CAT');

    const { body: first } = await book(carlos, [rex], day(10), day(15)).expect(
      201,
    );
    const busy = await book(carlos, [rex], day(12), day(20)).expect(409);
    expect(busy.body).toMatchObject({ code: 'PET_ALREADY_BOOKED' });
    expect(busy.body.message).toContain(`#${first.code}`);

    const shared = await book(carlos, [rex, luna], day(30), day(32)).expect(
      422,
    );
    expect(shared.body.code).toBe('ONLY_DOGS_SHARE_KENNEL');
  });

  it('regras do período e do tutor', async () => {
    const carlos = await owner();
    const ana = await owner('Ana');
    const rex = await pet(carlos, 'Rex');

    const cases: [string[], string, string, string][] = [
      [[rex], day(-1), day(2), 'CHECK_IN_IN_PAST'],
      [[rex], day(5), day(5), 'CHECK_OUT_NOT_AFTER_CHECK_IN'],
      [[rex], day(5), day(96), 'STAY_TOO_LONG'],
      [[rex], day(400), day(402), 'CHECK_IN_TOO_FAR'],
    ];
    for (const [pets, checkIn, checkOut, code] of cases) {
      const { body } = await book(carlos, pets, checkIn, checkOut).expect(422);
      expect(body.code).toBe(code);
    }

    const stranger = await book(ana, [rex], day(5), day(7)).expect(422);
    expect(stranger.body.code).toBe('PETS_FROM_ANOTHER_OWNER');

    await book(carlos, [rex], '2026-02-30', day(7)).expect(400);
    await book(carlos, [rex, rex], day(5), day(7)).expect(400);
    await book(
      carlos,
      ['6f1c3c1e-7a51-4c2e-9f0b-2f4f4f3f8a10'],
      day(5),
      day(7),
    ).expect(404);
  });

  it('hotel lotado quando não sobra canil ativo no período', async () => {
    await testApp.prisma.kennel.updateMany({
      where: { number: { gt: 1 } },
      data: { active: false },
    });
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    const thor = await pet(carlos, 'Thor');

    await book(carlos, [rex], day(10), day(15)).expect(201);
    const { body } = await book(carlos, [thor], day(14), day(16)).expect(409);
    expect(body.code).toBe('HOTEL_FULL');

    const availability = await api(
      'get',
      `/availability?checkIn=${day(14)}&checkOut=${day(16)}`,
    ).expect(200);
    expect(availability.body).toMatchObject({
      freeKennels: 0,
      available: false,
      nights: 2,
      total: '140.00',
    });
  });

  it('cancelar libera o canil e a reserva continua no histórico', async () => {
    await testApp.prisma.kennel.updateMany({
      where: { number: { gt: 1 } },
      data: { active: false },
    });
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    const thor = await pet(carlos, 'Thor');

    const { body: reservation } = await book(
      carlos,
      [rex],
      day(10),
      day(15),
    ).expect(201);
    const { body: cancelled } = await api(
      'patch',
      `/reservations/${reservation.id}/cancel`,
    ).expect(200);
    expect(cancelled).toMatchObject({ status: 'CANCELLED', canCancel: false });
    expect(cancelled.cancelledAt).toEqual(expect.any(String));

    await book(carlos, [thor], day(10), day(15)).expect(201);
    await book(carlos, [rex], day(10), day(15)).expect(409);

    const again = await api(
      'patch',
      `/reservations/${reservation.id}/cancel`,
    ).expect(409);
    expect(again.body.code).toBe('RESERVATION_ALREADY_CANCELLED');

    const list = await api('get', '/reservations?status=CANCELLED').expect(200);
    expect(list.body.meta.total).toBe(1);
  });

  it('não cancela no dia da entrada', async () => {
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    const { body } = await book(carlos, [rex], today, day(2)).expect(201);
    expect(body.status).toBe('IN_PROGRESS');

    const { body: error } = await api(
      'patch',
      `/reservations/${body.id}/cancel`,
    ).expect(422);
    expect(error.code).toBe('RESERVATION_ALREADY_STARTED');
  });

  it('lista com busca, filtros e indicadores', async () => {
    const carlos = await owner();
    const ana = await owner('Ana');
    const rex = await pet(carlos, 'Rex');
    const luna = await pet(ana, 'Luna', 'CAT');

    const { body: hosted } = await book(carlos, [rex], today, day(3)).expect(
      201,
    );
    const { body: upcoming } = await book(ana, [luna], day(5), day(8)).expect(
      201,
    );

    const byPet = await api('get', '/reservations?search=luna').expect(200);
    expect(byPet.body.data.map((r: { id: string }) => r.id)).toEqual([
      upcoming.id,
    ]);

    const byCode = await api(
      'get',
      `/reservations?search=%23${hosted.code}`,
    ).expect(200);
    expect(byCode.body.data.map((r: { id: string }) => r.id)).toEqual([
      hosted.id,
    ]);

    const inProgress = await api(
      'get',
      '/reservations?status=IN_PROGRESS',
    ).expect(200);
    expect(inProgress.body.data.map((r: { id: string }) => r.id)).toEqual([
      hosted.id,
    ]);

    const ofRex = await api('get', `/reservations?petId=${rex}`).expect(200);
    expect(ofRex.body.meta.total).toBe(1);

    const { body: summary } = await api(
      'get',
      `/reservations/summary?from=${day(-30)}`,
    ).expect(200);
    expect(summary).toEqual({
      today,
      reservations: 2,
      revenue: '420.00',
      hostedPets: 1,
      checkInsToday: 1,
      checkOutsToday: 0,
    });
  });

  it('filtra por tutor, por pet e pelas datas de entrada e saída', async () => {
    const carlos = await owner('Carlos');
    const ana = await owner('Ana');
    const rex = await pet(carlos, 'Rex');
    const luna = await pet(ana, 'Luna', 'CAT');
    const { body: first } = await book(carlos, [rex], day(5), day(8)).expect(
      201,
    );
    const { body: second } = await book(ana, [luna], day(8), day(10)).expect(
      201,
    );

    const ids = async (query: string) => {
      const { body } = await api('get', `/reservations?${query}`).expect(200);
      return (body.data as { id: string }[]).map((r) => r.id);
    };

    expect(await ids('owner=ana')).toEqual([second.id]);
    expect(await ids('pet=rex')).toEqual([first.id]);
    expect(await ids(`checkIn=${day(8)}`)).toEqual([second.id]);
    expect(await ids(`checkOut=${day(8)}`)).toEqual([first.id]);
    expect(await ids('sort=checkOut&order=asc')).toEqual([first.id, second.id]);
    expect(await ids(`checkInFrom=${day(6)}&checkInTo=${day(8)}`)).toEqual([
      second.id,
    ]);

    await api('patch', `/reservations/${second.id}/cancel`).expect(200);
    expect(await ids('status=ACTIVE')).toEqual([first.id]);

    const { body: summary } = await api('get', '/reservations/summary').expect(
      200,
    );
    expect(summary.today).toBe(today);
  });

  it('pet com reserva não é excluído nem transferido', async () => {
    const carlos = await owner();
    const ana = await owner('Ana');
    const rex = await pet(carlos, 'Rex');
    await book(carlos, [rex], day(10), day(12)).expect(201);

    const removed = await api('delete', `/pets/${rex}`).expect(409);
    expect(removed.body.code).toBe('PET_HAS_RESERVATIONS');

    const moved = await api('patch', `/pets/${rex}`)
      .send({ ownerId: ana })
      .expect(409);
    expect(moved.body.code).toBe('PET_HAS_RESERVATIONS');
  });

  it.each([1, 2, 3])(
    'CONCURRENCY - CONCURRENCY - reservas simultâneas para as mesmas datas nunca ocupam mais que os 15 canis (rodada %i)',
    async () => {
      const pets: { ownerId: string; petId: string }[] = [];
      for (let index = 0; index < 20; index++) {
        const ownerId = await owner(`Tutor ${index}`);
        pets.push({ ownerId, petId: await pet(ownerId, `Pet ${index}`) });
      }

      const responses = await Promise.all(
        pets.map(({ ownerId, petId }) =>
          book(ownerId, [petId], day(20), day(23)),
        ),
      );
      const statuses = responses.map((response) => response.status);

      expect(statuses.filter((status) => status === 201)).toHaveLength(15);
      expect(
        responses
          .filter((r) => r.status === 409)
          .map((r) => r.body.code as string),
      ).toEqual(Array(5).fill('HOTEL_FULL'));

      const kennels = new Set(
        responses
          .filter((r) => r.status === 201)
          .map((r) => r.body.kennel.number as number),
      );
      expect(kennels.size).toBe(15);
    },
  );

  it('pet que divide canil não vira gato enquanto a reserva não terminou', async () => {
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    const thor = await pet(carlos, 'Thor');
    const { body: reservation } = await book(
      carlos,
      [rex, thor],
      day(10),
      day(15),
    ).expect(201);

    const refused = await api('patch', `/pets/${rex}`)
      .send({ speciesId: species.CAT })
      .expect(422);
    expect(refused.body.code).toBe('PET_SHARES_KENNEL');

    // The same species, or another that shares, is fine.
    await api('patch', `/pets/${rex}`).send({ name: 'Rex II' }).expect(200);

    // The database refuses it too, even writing straight to it.
    await expect(
      testApp.prisma.pet.update({
        where: { id: rex },
        data: { speciesId: species.CAT },
      }),
    ).rejects.toThrow(/pets_species_keeps_shared_stays|23514/);

    await api('patch', `/reservations/${reservation.id}/cancel`).expect(200);
    await api('patch', `/pets/${rex}`)
      .send({ speciesId: species.CAT })
      .expect(200);
  });

  it('pet sozinho na reserva pode mudar de espécie', async () => {
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    await book(carlos, [rex], day(10), day(15)).expect(201);

    await api('patch', `/pets/${rex}`)
      .send({ speciesId: species.CAT })
      .expect(200);
  });

  it('CONCURRENCY - CONCURRENCY - o mesmo pet pedido em paralelo vira uma única reserva', async () => {
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');

    const responses = await Promise.all(
      Array.from({ length: 5 }, () => book(carlos, [rex], day(20), day(23))),
    );

    expect(responses.filter((r) => r.status === 201)).toHaveLength(1);
    expect(
      responses
        .filter((r) => r.status === 409)
        .map((r) => r.body.code as string),
    ).toEqual(Array(4).fill('PET_ALREADY_BOOKED'));
  });

  it('o banco recusa overbooking mesmo escrevendo direto nele', async () => {
    const carlos = await owner();
    const rex = await pet(carlos, 'Rex');
    const { body } = await book(carlos, [rex], day(10), day(15)).expect(201);

    const insert = testApp.prisma.reservation.create({
      data: {
        ownerId: carlos,
        kennelId: body.kennel.id,
        checkIn: toDbDate(day(12)),
        checkOut: toDbDate(day(14)),
        nights: 2,
        dailyRate: '70.00',
        totalAmount: '140.00',
      },
    });
    await expect(insert).rejects.toThrow(
      /reservations_kennel_no_overlap|23P01/,
    );
  });
});
