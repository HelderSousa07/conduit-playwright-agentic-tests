import type { ApiErrorResponse } from '../../src/api/types';
import { buildUser } from '../../src/data/user.factory';
import { expect, test } from '../../src/fixtures';

const JWT_FORMAT = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

interface JwtPayload {
  user?: {
    id?: number;
  };
  iat?: number;
  exp?: number;
}

function decodeJwtPayload(token: string): JwtPayload {
  const [, payloadSegment] = token.split('.');
  const decoded = Buffer.from(payloadSegment, 'base64url').toString('utf8');
  return JSON.parse(decoded) as JwtPayload;
}

test.describe('Parte A — Cadastro e Autenticação (API)', () => {
  test('registra usuário dinâmico e realiza login retornando JWT do usuário', async ({
    api,
  }, testInfo) => {
    const user = buildUser(testInfo.workerIndex);

    const registerResponse = await api.register(user);
    expect(registerResponse.status).toBe(201);

    const registerBody = await registerResponse.json();
    expect(registerBody.user).toMatchObject({
      id: expect.any(Number),
      email: user.email,
      username: user.username,
      token: expect.any(String),
    });
    expect(registerBody.user.token).toMatch(JWT_FORMAT);

    const loginResponse = await api.login({
      email: user.email,
      password: user.password,
    });
    expect(loginResponse.status).toBe(200);

    const loginBody = await loginResponse.json();
    expect(loginBody.user).toMatchObject({
      email: user.email,
      username: user.username,
    });
    expect(loginBody.user.token).toMatch(JWT_FORMAT);

    const payload = decodeJwtPayload(loginBody.user.token);
    expect(payload).toMatchObject({
      user: {
        id: registerBody.user.id,
      },
    });
  });

  test('rejeita login com senha inválida sem retornar token', async ({
    api,
  }, testInfo) => {
    const user = buildUser(testInfo.workerIndex);

    const registerResponse = await api.register(user);
    expect(registerResponse.status).toBe(201);

    const loginResponse = await api.login({
      email: user.email,
      password: `${user.password}-invalida`,
    });

    // A API pública do Conduit (Bondar Academy) devolve 403 Forbidden para credenciais inválidas.
    expect(loginResponse.status).toBe(403);

    const errorBody = await loginResponse.json<
      ApiErrorResponse & Record<string, unknown>
    >();
    expect(errorBody).toEqual({
      errors: expect.any(Object),
    });
    expect(errorBody).not.toHaveProperty('token');
    expect(errorBody).not.toHaveProperty('user');
  });
});
