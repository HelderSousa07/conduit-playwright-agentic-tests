import { test as base, type Page } from '@playwright/test';
import { ConduitApi, DEFAULT_API_URL } from '../api/conduit-api';
import { buildUser } from '../data/user.factory';
import { ArticlePage } from '../pages/article.page';
import { EditorPage } from '../pages/editor.page';
import { HomePage } from '../pages/home.page';

export const AUTH_STORAGE_KEY = 'jwtToken';

export interface WorkerUser {
  id: number;
  username: string;
  email: string;
  password: string;
  token: string;
}

interface TestFixtures {
  api: ConduitApi;
  authenticatedPage: Page;
  homePage: HomePage;
  editorPage: EditorPage;
  articlePage: ArticlePage;
}

interface WorkerFixtures {
  workerUser: WorkerUser;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  workerUser: [
    async ({ playwright }, use, workerInfo) => {
      const apiContext = await playwright.request.newContext();
      let workerUser: WorkerUser;
      try {
        const api = new ConduitApi(apiContext, DEFAULT_API_URL);
        const credentials = buildUser(workerInfo.workerIndex);

        const registerResponse = await api.register(credentials);
        if (!registerResponse.ok) {
          throw new Error(
            `Falha ao registrar usuário do worker ${workerInfo.workerIndex}: status ${registerResponse.status}`,
          );
        }
        const registered = await registerResponse.json();

        const loginResponse = await api.login({
          email: credentials.email,
          password: credentials.password,
        });
        if (!loginResponse.ok) {
          throw new Error(
            `Falha ao autenticar usuário do worker ${workerInfo.workerIndex}: status ${loginResponse.status}`,
          );
        }
        const loggedIn = await loginResponse.json();

        workerUser = {
          id: registered.user.id,
          username: loggedIn.user.username,
          email: loggedIn.user.email,
          password: credentials.password,
          token: loggedIn.user.token,
        };
      } finally {
        await apiContext.dispose();
      }

      await use(workerUser);
    },
    { scope: 'worker' },
  ],

  api: async ({ request }, use) => {
    await use(new ConduitApi(request, DEFAULT_API_URL));
  },

  authenticatedPage: async ({ page, workerUser }, use) => {
    await page.addInitScript(
      ({ key, token }) => {
        window.localStorage.setItem(key, token);
      },
      { key: AUTH_STORAGE_KEY, token: workerUser.token },
    );
    await use(page);
  },

  homePage: async ({ authenticatedPage }, use) => {
    await use(new HomePage(authenticatedPage));
  },

  editorPage: async ({ authenticatedPage }, use) => {
    await use(new EditorPage(authenticatedPage));
  },

  articlePage: async ({ authenticatedPage }, use) => {
    await use(new ArticlePage(authenticatedPage));
  },
});

export { expect } from '@playwright/test';
