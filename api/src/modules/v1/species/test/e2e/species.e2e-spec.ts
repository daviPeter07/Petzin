import { createAccessToken } from '@/common/test/helpers/auth-token';
import { cleanDatabase } from '@/common/test/helpers/clean-database';
import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';
import {
  shiftDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';

describe('Espécies (e2e)', () => {
  let testApp: TestApp;
  let token: string;
  const day = (offset: number) =>
    shiftDate(todayInTimeZone('America/Manaus'), offset);

  const api = (method: 'get' | 'post', url: string) =>
    testApp
      .api()
      [method](`/api/v1${url}`)
      .set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    testApp = await createTestApp();
    token = await createAccessToken(testApp);
  });

  beforeEach(() => cleanDatabase(testApp));

  afterAll(async () => {
    await cleanDatabase(testApp);
    await testApp.close();
  });

  it('começa com cachorro, gato e outro; só cachorro divide canil', async () => {
    const { body } = await api('get', '/species').expect(200);
    expect(
      body.map((s: { name: string; canShareKennel: boolean }) => [
        s.name,
        s.canShareKennel,
      ]),
    ).toEqual([
      ['Cachorro', true],
      ['Gato', false],
      ['Outro', false],
    ]);
  });

  it('cadastra uma espécie nova; o mesmo nome, com outra caixa, é recusado', async () => {
    const { body } = await api('post', '/species')
      .send({ name: '  Coelho ' })
      .expect(201);
    expect(body).toMatchObject({
      name: 'Coelho',
      canShareKennel: false,
      petsCount: 0,
    });

    const duplicate = await api('post', '/species')
      .send({ name: 'coelho' })
      .expect(409);
    expect(duplicate.body.code).toBe('SPECIES_ALREADY_EXISTS');
  });

  it('dois coelhos do mesmo tutor não dividem canil', async () => {
    const { body: coelho } = await api('post', '/species').send({
      name: 'Coelho',
    });
    const { body: owner } = await api('post', '/owners').send({
      name: 'Ana',
      phone: '11999999999',
    });
    const pet = async (name: string) =>
      (
        await api('post', '/pets').send({
          ownerId: owner.id,
          name,
          speciesId: coelho.id,
        })
      ).body.id as string;
    const petIds = [await pet('Fred'), await pet('Bia')];

    const { body } = await api('post', '/reservations')
      .send({ ownerId: owner.id, petIds, checkIn: day(5), checkOut: day(7) })
      .expect(422);
    expect(body.code).toBe('ONLY_DOGS_SHARE_KENNEL');
  });
});
