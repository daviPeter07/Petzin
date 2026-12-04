import { createAccessToken } from '@/common/test/helpers/auth-token';
import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';
import { todayInTimeZone } from '@/utils/functions/calendar-date.function';

describe('Calendário (e2e)', () => {
  let testApp: TestApp;
  let token: string;

  beforeAll(async () => {
    testApp = await createTestApp();
    token = await createAccessToken(testApp);
  });

  afterAll(() => testApp.close());

  it('devolve hoje no fuso do hotel', async () => {
    const { body } = await testApp
      .api()
      .get('/api/v1/calendar/today')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(body).toEqual({
      today: todayInTimeZone('America/Manaus'),
      timeZone: 'America/Manaus',
    });
  });

  it('é rota privada', async () => {
    await testApp.api().get('/api/v1/calendar/today').expect(401);
  });
});
