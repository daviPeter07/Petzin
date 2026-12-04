import sharp from 'sharp';
import { createAccessToken } from '@/common/test/helpers/auth-token';
import { cleanDatabase } from '@/common/test/helpers/clean-database';
import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';
import { speciesIds } from '@/common/test/helpers/species';

// Runs against the MinIO from docker-compose (`docker compose up -d minio`).
describe('Foto do pet (e2e)', () => {
  let testApp: TestApp;
  let token: string;
  let species: Awaited<ReturnType<typeof speciesIds>>;
  let petId: string;

  const api = (method: 'get' | 'put' | 'delete' | 'post', url: string) =>
    testApp
      .api()
      [method](`/api/v1${url}`)
      .set('Authorization', `Bearer ${token}`);

  const photo = (width = 1200, height = 900) =>
    sharp({
      create: {
        width,
        height,
        channels: 3,
        background: { r: 201, g: 221, b: 63 },
      },
    })
      .png()
      .toBuffer();

  beforeAll(async () => {
    testApp = await createTestApp();
    token = await createAccessToken(testApp);
    species = await speciesIds(testApp);
  });

  beforeEach(async () => {
    await cleanDatabase(testApp);
    const { body: owner } = await api('post', '/owners').send({
      name: 'Carlos',
      phone: '11999999999',
    });
    const { body: pet } = await api('post', '/pets').send({
      ownerId: owner.id,
      name: 'Rex',
      speciesId: species.DOG,
    });
    petId = pet.id;
  });

  afterAll(() => testApp.close());

  it('envia, troca e remove a foto; a URL é pública', async () => {
    const first = await api('put', `/pets/${petId}/photo`)
      .attach('photo', await photo(), 'rex.png')
      .expect(200);
    const firstUrl = first.body.photoUrl as string;
    expect(firstUrl).toMatch(/\/pets\/.+\.webp$/);

    const served = await fetch(firstUrl);
    expect(served.status).toBe(200);
    expect(served.headers.get('content-type')).toBe('image/webp');
    const { width, height } = await sharp(
      Buffer.from(await served.arrayBuffer()),
    ).metadata();
    expect({ width, height }).toEqual({ width: 800, height: 800 });

    const second = await api('put', `/pets/${petId}/photo`)
      .attach('photo', await photo(800, 1000), 'rex-2.png')
      .expect(200);
    expect(second.body.photoUrl).not.toBe(firstUrl);
    expect((await fetch(firstUrl)).status).toBe(404);

    await api('delete', `/pets/${petId}/photo`).expect(204);
    const { body } = await api('get', `/pets/${petId}`).expect(200);
    expect(body.photoUrl).toBeNull();
    expect((await fetch(second.body.photoUrl as string)).status).toBe(404);
  });

  it('arquivo que não é foto é 422; sem arquivo, 400', async () => {
    const invalid = await api('put', `/pets/${petId}/photo`)
      .attach('photo', Buffer.from('texto'), 'rex.png')
      .expect(422);
    expect(invalid.body.code).toBe('PET_PHOTO_UNSUPPORTED');

    await api('put', `/pets/${petId}/photo`).expect(400);
  });

  it('foto acima de 5 MB é recusada com 413', async () => {
    const tooBig = Buffer.alloc(5 * 1024 * 1024 + 1);
    const { body } = await api('put', `/pets/${petId}/photo`)
      .attach('photo', tooBig, 'grande.png')
      .expect(413);
    expect(body.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('excluir o pet apaga a foto do armazenamento', async () => {
    const { body } = await api('put', `/pets/${petId}/photo`)
      .attach('photo', await photo(), 'rex.png')
      .expect(200);

    await api('delete', `/pets/${petId}`).expect(204);
    expect((await fetch(body.photoUrl as string)).status).toBe(404);
  });
});
