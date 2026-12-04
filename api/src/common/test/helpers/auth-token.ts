import type { TestApp } from './create-test-app';

/** Registers a throwaway user and returns its access token for private routes. */
export async function createAccessToken(testApp: TestApp): Promise<string> {
  const response = await testApp
    .api()
    .post('/api/v1/auth/register')
    .send({
      name: 'Recepção',
      email: `recepcao-${Date.now()}-${Math.random()}@petzin.com`,
      password: 'senha-segura',
    })
    .expect(201);
  return response.body.accessToken as string;
}
