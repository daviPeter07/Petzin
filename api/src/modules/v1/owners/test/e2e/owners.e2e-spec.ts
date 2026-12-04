import { createAccessToken } from '@/common/test/helpers/auth-token';
import { cleanDatabase } from '@/common/test/helpers/clean-database';
import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';
import { speciesIds } from '@/common/test/helpers/species';

describe('Owners (e2e)', () => {
  let testApp: TestApp;
  let token: string;
  let species: Awaited<ReturnType<typeof speciesIds>>;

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
  });

  afterAll(() => testApp.close());

  it('cadastra com telefone mascarado e guarda só os dígitos', async () => {
    const { body } = await api('post', '/owners')
      .send({ name: '  Carlos Almeida ', phone: '(92) 99123-4567' })
      .expect(201);

    expect(body).toMatchObject({
      name: 'Carlos Almeida',
      phone: '92991234567',
      petsCount: 0,
    });
  });

  it('o novo telefone do Carlos vale em um lugar só', async () => {
    const { body: carlos } = await api('post', '/owners')
      .send({ name: 'Carlos Almeida', phone: '11999999999' })
      .expect(201);

    await api('patch', `/owners/${carlos.id}`)
      .send({ phone: '11988887777' })
      .expect(200);

    const { body } = await api('get', `/owners/${carlos.id}`).expect(200);
    expect(body).toMatchObject({ phone: '11988887777', pets: [] });
  });

  it('busca por nome ou por parte do telefone, com paginação', async () => {
    await api('post', '/owners').send({
      name: 'Ana Lima',
      phone: '92988776655',
    });
    await api('post', '/owners').send({
      name: 'Bruno Souza',
      phone: '92911112222',
    });

    const byName = await api('get', '/owners?search=ana').expect(200);
    expect(byName.body.data.map((o: { name: string }) => o.name)).toEqual([
      'Ana Lima',
    ]);

    const byPhone = await api('get', '/owners?search=(92) 9111').expect(200);
    expect(byPhone.body.data.map((o: { name: string }) => o.name)).toEqual([
      'Bruno Souza',
    ]);

    const paged = await api(
      'get',
      '/owners?perPage=1&sort=name&order=asc',
    ).expect(200);
    expect(paged.body.meta).toEqual({
      currentPage: 1,
      lastPage: 2,
      perPage: 1,
      total: 2,
    });
    expect(paged.body.data[0].name).toBe('Ana Lima');
  });

  it('recusa telefone sem DDD com o erro no campo', async () => {
    const { body } = await api('post', '/owners')
      .send({ name: 'Carlos', phone: '99123-4567' })
      .expect(400);

    expect(body.errors).toEqual([
      { field: 'phone', messages: ['Informe o telefone com DDD.'] },
    ]);
  });

  it('tutor com pets não é excluído; sem pets, sim', async () => {
    const { body: owner } = await api('post', '/owners').send({
      name: 'Carlos',
      phone: '11999999999',
    });
    const { body: pet } = await api('post', '/pets')
      .send({ ownerId: owner.id, name: 'Rex', speciesId: species.DOG })
      .expect(201);

    const conflict = await api('delete', `/owners/${owner.id}`).expect(409);
    expect(conflict.body.code).toBe('OWNER_HAS_PETS');

    await api('delete', `/pets/${pet.id}`).expect(204);
    await api('delete', `/owners/${owner.id}`).expect(204);
    await api('get', `/owners/${owner.id}`).expect(404);
  });

  it('indicadores contam tutores, pets e quem ainda não tem pet', async () => {
    const { body: owner } = await api('post', '/owners').send({
      name: 'Carlos',
      phone: '11999999999',
    });
    await api('post', '/owners').send({ name: 'Ana', phone: '11988887777' });
    await api('post', '/pets').send({
      ownerId: owner.id,
      name: 'Rex',
      speciesId: species.DOG,
    });

    const { body } = await api('get', '/owners/summary').expect(200);
    expect(body).toEqual({ owners: 2, pets: 1, withoutPets: 1, newOwners: 2 });
  });

  it('id que não é UUID responde 400; UUID inexistente, 404', async () => {
    await api('get', '/owners/123').expect(400);
    const { body } = await api(
      'get',
      '/owners/6f1c3c1e-7a51-4c2e-9f0b-2f4f4f3f8a10',
    ).expect(404);
    expect(body.code).toBe('RESOURCE_NOT_FOUND');
  });

  it('cadastra o tutor já com o pet, de uma vez', async () => {
    const { body } = await api('post', '/owners')
      .send({
        name: 'Carlos',
        phone: '11999999999',
        pets: [
          { name: 'Rex', speciesId: species.DOG, breed: 'Labrador' },
          { name: 'Mia', speciesId: species.CAT },
        ],
      })
      .expect(201);
    expect(body.petsCount).toBe(2);

    const { body: details } = await api('get', `/owners/${body.id}`).expect(
      200,
    );
    expect(details.pets).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'Rex',
          species: expect.objectContaining({ name: 'Cachorro' }),
        }),
        expect.objectContaining({
          name: 'Mia',
          species: expect.objectContaining({ name: 'Gato' }),
        }),
      ]),
    );
  });

  it('recusa mais de 10 pets de uma vez', async () => {
    const pets = Array.from({ length: 11 }, (_, i) => ({
      name: `Pet ${i}`,
      speciesId: species.CAT,
    }));
    await api('post', '/owners')
      .send({ name: 'Carlos', phone: '11999999999', pets })
      .expect(400);
  });

  it('pet com espécie inexistente desfaz o cadastro inteiro', async () => {
    await api('post', '/owners')
      .send({
        name: 'Carlos',
        phone: '11999999999',
        pets: [
          { name: 'Rex', speciesId: '6f1c3c1e-7a51-4c2e-9f0b-2f4f4f3f8a10' },
        ],
      })
      .expect(404);
    const { body } = await api('get', '/owners').expect(200);
    expect(body.meta.total).toBe(0);
  });

  it('filtra quem tem ou não tem pets', async () => {
    await api('post', '/owners').send({
      name: 'Carlos',
      phone: '11999999999',
      pets: [{ name: 'Rex', speciesId: species.DOG }],
    });
    await api('post', '/owners').send({ name: 'Ana', phone: '11988887777' });

    const without = await api('get', '/owners?hasPets=false').expect(200);
    expect(without.body.data.map((o: { name: string }) => o.name)).toEqual([
      'Ana',
    ]);

    const recent = await api('get', '/owners?createdWithin=30').expect(200);
    expect(recent.body.meta.total).toBe(2);
  });
});
