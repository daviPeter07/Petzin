import { createTestApp, TestApp } from '@/common/test/helpers/create-test-app';

describe('Auth (e2e)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  beforeEach(async () => {
    await testApp.prisma.user.deleteMany();
  });

  afterAll(() => testApp.close());

  const newUser = {
    name: 'Ana Souza',
    email: 'ana@petzin.com',
    password: 'senha-segura',
  };

  it('cadastro → me → login → refresh', async () => {
    const registered = await testApp
      .api()
      .post('/api/v1/auth/register')
      .send(newUser)
      .expect(201);
    expect(registered.body.user).toMatchObject({
      name: 'Ana Souza',
      email: 'ana@petzin.com',
    });
    expect(registered.body.user).not.toHaveProperty('passwordHash');

    await testApp
      .api()
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${registered.body.accessToken}`)
      .expect(200);

    const logged = await testApp
      .api()
      .post('/api/v1/auth/login')
      .send({ email: 'ANA@petzin.com', password: 'senha-segura' })
      .expect(200);

    const refreshed = await testApp
      .api()
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: logged.body.refreshToken })
      .expect(200);
    expect(refreshed.body.accessToken).toEqual(expect.any(String));
  });

  it('rota privada sem token responde 401 no formato padrão', async () => {
    const response = await testApp.api().get('/api/v1/auth/me').expect(401);
    expect(response.body).toMatchObject({
      statusCode: 401,
      code: 'UNAUTHORIZED',
      path: '/api/v1/auth/me',
    });
  });

  it('o refresh token não serve como access token', async () => {
    const { body } = await testApp
      .api()
      .post('/api/v1/auth/register')
      .send(newUser);
    await testApp
      .api()
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${body.refreshToken}`)
      .expect(401);
  });

  it('e-mail duplicado responde 409', async () => {
    await testApp.api().post('/api/v1/auth/register').send(newUser).expect(201);
    const response = await testApp
      .api()
      .post('/api/v1/auth/register')
      .send({ ...newUser, email: 'Ana@PetzIn.com' })
      .expect(409);
    expect(response.body.code).toBe('EMAIL_ALREADY_REGISTERED');
  });

  it('senha errada responde 401', async () => {
    await testApp.api().post('/api/v1/auth/register').send(newUser);
    await testApp
      .api()
      .post('/api/v1/auth/login')
      .send({ email: newUser.email, password: 'outra-senha' })
      .expect(401);
  });

  it('corpo inválido responde 400 com os erros por campo', async () => {
    const response = await testApp
      .api()
      .post('/api/v1/auth/register')
      .send({ name: '', email: 'nao-e-email', password: '123', admin: true })
      .expect(400);

    expect(response.body.code).toBe('VALIDATION_FAILED');
    const fields = response.body.errors.map(
      (error: { field: string }) => error.field,
    );
    expect(fields).toEqual(
      expect.arrayContaining(['name', 'email', 'password', 'admin']),
    );
  });

  it('JSON malformado responde 400', async () => {
    const response = await testApp
      .api()
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ')
      .expect(400);
    expect(response.body.code).toBe('BAD_REQUEST');
  });
});
