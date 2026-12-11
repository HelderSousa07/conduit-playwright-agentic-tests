import { randomUUID } from 'node:crypto';
import type { Page, Response } from '@playwright/test';
import type { ApiErrorResponse, ArticleResponse } from '../../src/api/types';
import { buildArticle } from '../../src/data/article.factory';
import { expect, test } from '../../src/fixtures';

// A SPA Angular envia POST para /api/articles/ (com barra final) e GET para /api/articles?author=...
const ARTICLES_ENDPOINT_PATH = /\/api\/articles\/?$/;

interface InterceptedPost {
  method: string;
  postData: string | null;
}

interface AuthorArticlesResponse {
  articles: Array<{
    slug: string;
    title: string;
  }>;
  articlesCount: number;
}

async function mockPublishServerError(
  page: Page,
  responseOptions: { contentType: string; body: string },
): Promise<{
  interceptedPosts: InterceptedPost[];
  fallbackMethods: string[];
}> {
  const interceptedPosts: InterceptedPost[] = [];
  const fallbackMethods: string[] = [];

  await page.route(
    (url) => ARTICLES_ENDPOINT_PATH.test(url.pathname),
    async (route) => {
      const request = route.request();
      if (request.method() !== 'POST') {
        fallbackMethods.push(request.method());
        await route.fallback();
        return;
      }

      interceptedPosts.push({
        method: request.method(),
        postData: request.postData(),
      });

      await route.fulfill({
        status: 500,
        contentType: responseOptions.contentType,
        body: responseOptions.body,
      });
    },
  );

  return { interceptedPosts, fallbackMethods };
}

async function trackCreatedSlug(
  response: Response,
  createdSlugs: string[],
): Promise<void> {
  try {
    const body = (await response.json()) as Partial<ArticleResponse>;
    if (body?.article?.slug) {
      createdSlugs.push(body.article.slug);
    }
  } catch {
    // Respostas 500 em texto puro ou sem JSON não possuem slug para limpeza.
  }
}

test.describe('Parte B — Resiliência na publicação com falha 500 (Network Mocking)', () => {
  const createdSlugs: string[] = [];

  test.afterEach(async ({ api, workerUser }) => {
    const slugsToDelete = createdSlugs.splice(0);
    for (const slug of slugsToDelete) {
      const deleteResponse = await api.deleteArticle(slug, workerUser.token);
      expect(
        deleteResponse.status,
        `Falha ao excluir artigo ${slug} no teardown`,
      ).toBe(204);
    }
  });

  test('intercepta POST /api/articles com 500 estruturado, exibe erro e mantém editor utilizável', async ({
    authenticatedPage,
    workerUser,
    homePage,
    editorPage,
  }, testInfo) => {
    const expectedTag = `tag-w${testInfo.workerIndex}-${randomUUID().slice(0, 8)}`;
    const article = buildArticle(testInfo.workerIndex, {
      tagList: [expectedTag],
    });
    const updatedTitle = `${article.title} (revisado)`;
    const pageErrors: Error[] = [];
    authenticatedPage.on('pageerror', (error) => {
      pageErrors.push(error);
    });

    const errorPayload: ApiErrorResponse = {
      errors: {
        server: ['Internal Server Error'],
      },
    };
    const { interceptedPosts, fallbackMethods } = await mockPublishServerError(
      authenticatedPage,
      {
        contentType: 'application/json',
        body: JSON.stringify(errorPayload),
      },
    );

    await homePage.goto();
    await expect(homePage.profileLink(workerUser.username)).toBeVisible();

    await homePage.openNewArticle();
    await expect(authenticatedPage).toHaveURL(/\/editor$/);

    const firstResponse = await editorPage.publishAndWaitForResponse(article);
    await trackCreatedSlug(firstResponse, createdSlugs);

    expect(firstResponse.status()).toBe(500);
    expect(interceptedPosts).toHaveLength(1);
    expect(interceptedPosts[0].method).toBe('POST');
    expect(interceptedPosts[0].postData).toContain(article.title);

    await expect(authenticatedPage).toHaveURL(/\/editor$/);
    await expect(authenticatedPage).not.toHaveURL(/\/article\//);
    await expect(editorPage.errorMessages).toBeVisible();
    await expect(editorPage.errorMessages).toHaveText([
      'server Internal Server Error',
    ]);

    await expect(editorPage.titleInput).toHaveValue(article.title);
    await expect(editorPage.descriptionInput).toHaveValue(article.description);
    await expect(editorPage.bodyInput).toHaveValue(article.body);
    await expect(editorPage.tagItem(expectedTag)).toBeVisible();

    await expect(editorPage.titleInput).toBeEnabled();
    await expect(editorPage.descriptionInput).toBeEnabled();
    await expect(editorPage.bodyInput).toBeEnabled();
    await expect(editorPage.publishButton).toBeEnabled();

    await editorPage.titleInput.fill(updatedTitle);
    const secondResponse = await editorPage.submitAndWaitForResponse();
    await trackCreatedSlug(secondResponse, createdSlugs);

    expect(secondResponse.status()).toBe(500);
    expect(interceptedPosts).toHaveLength(2);
    expect(interceptedPosts[1].postData).toContain(updatedTitle);
    await expect(authenticatedPage).toHaveURL(/\/editor$/);
    await expect(editorPage.titleInput).toHaveValue(updatedTitle);

    const authorArticlesPromise = authenticatedPage.waitForResponse(
      (response) =>
        response.request().method() === 'GET' &&
        ARTICLES_ENDPOINT_PATH.test(new URL(response.url()).pathname) &&
        new URL(response.url()).searchParams.get('author') ===
          workerUser.username,
    );
    await homePage.profileLink(workerUser.username).click();
    const authorArticlesResponse = await authorArticlesPromise;

    expect(authorArticlesResponse.status()).toBe(200);
    expect(fallbackMethods).toContain('GET');

    const authorArticlesBody =
      (await authorArticlesResponse.json()) as AuthorArticlesResponse;
    const leakedTitles = authorArticlesBody.articles.map((item) => item.title);
    expect(leakedTitles).not.toContain(article.title);
    expect(leakedTitles).not.toContain(updatedTitle);
    expect(createdSlugs).toHaveLength(0);
    expect(pageErrors).toEqual([]);
  });

  test('mantém editor íntegro sem exceções quando 500 retorna corpo sem objeto errors', async ({
    authenticatedPage,
    workerUser,
    homePage,
    editorPage,
  }, testInfo) => {
    const expectedTag = `tag-w${testInfo.workerIndex}-${randomUUID().slice(0, 8)}`;
    const article = buildArticle(testInfo.workerIndex, {
      tagList: [expectedTag],
    });
    const updatedTitle = `${article.title} (apos 500)`;
    const pageErrors: Error[] = [];
    authenticatedPage.on('pageerror', (error) => {
      pageErrors.push(error);
    });

    const { interceptedPosts } = await mockPublishServerError(
      authenticatedPage,
      {
        contentType: 'text/plain',
        body: 'Internal Server Error',
      },
    );

    await homePage.goto();
    await expect(homePage.profileLink(workerUser.username)).toBeVisible();

    await homePage.openNewArticle();
    await expect(authenticatedPage).toHaveURL(/\/editor$/);

    const response = await editorPage.publishAndWaitForResponse(article);
    await trackCreatedSlug(response, createdSlugs);

    expect(response.status()).toBe(500);
    expect(interceptedPosts).toHaveLength(1);

    await expect(authenticatedPage).toHaveURL(/\/editor$/);
    await expect(authenticatedPage).not.toHaveURL(/\/article\//);
    // Sem a chave "errors" no payload, o ListErrorsComponent da SPA renderiza a lista vazia sem quebrar a tela.
    await expect(editorPage.errorMessages).toHaveCount(0);

    await expect(editorPage.titleInput).toHaveValue(article.title);
    await expect(editorPage.descriptionInput).toHaveValue(article.description);
    await expect(editorPage.bodyInput).toHaveValue(article.body);
    await expect(editorPage.tagItem(expectedTag)).toBeVisible();

    await expect(editorPage.publishButton).toBeEnabled();
    await editorPage.titleInput.fill(updatedTitle);
    await expect(editorPage.titleInput).toHaveValue(updatedTitle);
    expect(createdSlugs).toHaveLength(0);
    expect(pageErrors).toEqual([]);
  });
});
