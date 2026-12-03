import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';

describe('Health (e2e)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(() => testApp.close());

  it('GET /health é público e confere o banco', async () => {
    const response = await testApp.api().get('/api/v1/health').expect(200);
    expect(response.body).toMatchObject({ status: 'ok', database: 'ok' });
  });

  it('rota inexistente responde 404 ROUTE_NOT_FOUND', async () => {
    const response = await testApp.api().get('/api/v1/nao-existe').expect(404);
    expect(response.body.code).toBe('ROUTE_NOT_FOUND');
  });
});
