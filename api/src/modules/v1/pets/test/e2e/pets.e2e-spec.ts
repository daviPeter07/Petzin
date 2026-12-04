import { createAccessToken } from '@/common/test/helpers/auth-token';
import { cleanDatabase } from '@/common/test/helpers/clean-database';
import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';
import { speciesIds } from '@/common/test/helpers/species';
import {
  shiftDate,
  todayInTimeZone,
} from '@/utils/functions/calendar-date.function';

describe('Pets e histórico médico (e2e)', () => {
  let testApp: TestApp;
  let token: string;
  let species: Awaited<ReturnType<typeof speciesIds>>;
  let ownerId: string;

  const api = (method: 'get' | 'post' | 'patch' | 'delete', url: string) =>
    testApp
      .api()
      [method](`/api/v1${url}`)
      .set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    testApp = await createTestApp();
    token = await createAccessToken(testApp);
    species = await speciesIds(testApp);
  });

  beforeEach(async () => {
    await cleanDatabase(testApp);
    const { body } = await api('post', '/owners').send({
      name: 'Carlos Almeida',
      phone: '11999999999',
    });
    ownerId = body.id;
  });

  afterAll(() => testApp.close());

  const createPet = (data: Record<string, unknown>) =>
    api('post', '/pets').send({ ownerId, ...data });

  it('cadastra pet com tutor; raça em branco vira null', async () => {
    const { body } = await createPet({
      name: 'Bidu',
      speciesId: species.OTHER,
      breed: '  ',
    }).expect(201);

    expect(body).toMatchObject({
      name: 'Bidu',
      species: { id: species.OTHER, name: 'Outro', canShareKennel: false },
      breed: null,
      owner: { id: ownerId, name: 'Carlos Almeida' },
    });
  });

  it('espécie fora da lista e tutor inexistente são recusados', async () => {
    const invalid = await createPet({
      name: 'Rex',
      speciesId: 'Cachorra',
    }).expect(400);
    expect(invalid.body.errors[0].field).toBe('speciesId');

    const missing = await api('post', '/pets')
      .send({
        ownerId: '6f1c3c1e-7a51-4c2e-9f0b-2f4f4f3f8a10',
        name: 'Rex',
        speciesId: species.DOG,
      })
      .expect(404);
    expect(missing.body.code).toBe('RESOURCE_NOT_FOUND');
  });

  it('filtra por espécie e busca pelo nome do pet ou do tutor', async () => {
    await createPet({ name: 'Rex', speciesId: species.DOG });
    await createPet({ name: 'Luna', speciesId: species.CAT });

    const cats = await api('get', `/pets?speciesId=${species.CAT}`).expect(200);
    expect(cats.body.data.map((p: { name: string }) => p.name)).toEqual([
      'Luna',
    ]);

    const byOwner = await api('get', '/pets?search=carlos&sort=name').expect(
      200,
    );
    expect(byOwner.body.meta.total).toBe(2);

    const summary = await api('get', '/pets/summary').expect(200);
    expect(summary.body).toEqual({
      total: 2,
      bySpecies: [
        { species: { id: species.DOG, name: 'Cachorro' }, pets: 1 },
        { species: { id: species.CAT, name: 'Gato' }, pets: 1 },
      ],
    });
  });

  it('histórico do Rex: mais recente primeiro, filtrável por tipo', async () => {
    const { body: rex } = await createPet({
      name: 'Rex',
      speciesId: species.DOG,
    });
    const records = `/pets/${rex.id}/health-records`;

    await api('post', records)
      .send({
        type: 'CONSULTATION',
        recordedOn: '2026-06-03',
        description: 'Check-up.',
      })
      .expect(201);
    await api('post', records)
      .send({ type: 'VACCINE', recordedOn: '2026-11-10', description: 'V10.' })
      .expect(201);

    const all = await api('get', records).expect(200);
    expect(all.body.map((r: { recordedOn: string }) => r.recordedOn)).toEqual([
      '2026-11-10',
      '2026-06-03',
    ]);

    const vaccines = await api('get', `${records}?type=VACCINE`).expect(200);
    expect(vaccines.body).toHaveLength(1);
  });

  it('data inexistente é 400; data futura é 422', async () => {
    const { body: rex } = await createPet({
      name: 'Rex',
      speciesId: species.DOG,
    });
    const records = `/pets/${rex.id}/health-records`;

    await api('post', records)
      .send({ type: 'VACCINE', recordedOn: '2026-02-30', description: 'V10.' })
      .expect(400);

    const tomorrow = shiftDate(todayInTimeZone('America/Manaus'), 1);
    const future = await api('post', records)
      .send({ type: 'VACCINE', recordedOn: tomorrow, description: 'V10.' })
      .expect(422);
    expect(future.body.code).toBe('HEALTH_RECORD_IN_FUTURE');
  });

  it('pet com histórico não é excluído; o registro pode ser removido', async () => {
    const { body: rex } = await createPet({
      name: 'Rex',
      speciesId: species.DOG,
    });
    const { body: record } = await api('post', `/pets/${rex.id}/health-records`)
      .send({
        type: 'NOTE',
        recordedOn: '2026-06-03',
        description: 'Lançado por engano.',
      })
      .expect(201);

    const conflict = await api('delete', `/pets/${rex.id}`).expect(409);
    expect(conflict.body.code).toBe('PET_HAS_HEALTH_RECORDS');

    await api('delete', `/pets/${rex.id}/health-records/${record.id}`).expect(
      204,
    );
    await api('delete', `/pets/${rex.id}/health-records/${record.id}`).expect(
      404,
    );
    await api('delete', `/pets/${rex.id}`).expect(204);
  });

  it('transfere o pet para outro tutor', async () => {
    const { body: rex } = await createPet({
      name: 'Rex',
      speciesId: species.DOG,
    });
    const { body: ana } = await api('post', '/owners').send({
      name: 'Ana',
      phone: '11988887777',
    });

    const { body } = await api('patch', `/pets/${rex.id}`)
      .send({ ownerId: ana.id })
      .expect(200);
    expect(body.owner).toMatchObject({ id: ana.id, name: 'Ana' });
  });
});
