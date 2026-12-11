import type { TestInfo } from '@playwright/test';
import type { ConduitApi } from '../../src/api/conduit-api';
import type { ArticleResponse, CreateArticleInput } from '../../src/api/types';
import { buildArticle } from '../../src/data/article.factory';
import { expect, test } from '../../src/fixtures';

function cleanupKey(testInfo: TestInfo): string {
  return `${testInfo.testId}#r${testInfo.repeatEachIndex}#a${testInfo.retry}`;
}

test.describe('Parte B — Isolamento de dados em paralelo e limpeza via API', () => {
  test.describe.configure({ mode: 'parallel' });

  const createdSlugs = new Map<string, string>();

  async function createTrackedArticle(
    api: ConduitApi,
    article: CreateArticleInput,
    token: string,
    testInfo: TestInfo,
  ): Promise<{ status: number; slug: string | undefined }> {
    const response = await api.createArticle(article, token);
    let body: Partial<ArticleResponse> | undefined;
    try {
      body = await response.json<Partial<ArticleResponse>>();
    } catch {
      body = undefined;
    }

    const slug = body?.article?.slug;
    if (slug) {
      createdSlugs.set(cleanupKey(testInfo), slug);
    }

    return { status: response.status, slug };
  }

  test.afterEach(async ({ api, workerUser }, testInfo) => {
    const key = cleanupKey(testInfo);
    const slugToDelete = createdSlugs.get(key);
    if (!slugToDelete) {
      return;
    }
    createdSlugs.delete(key);

    const deleteResponse = await api.deleteArticle(
      slugToDelete,
      workerUser.token,
    );
    expect(
      deleteResponse.status,
      `Falha ao excluir artigo ${slugToDelete} no teardown`,
    ).toBe(204);

    const getAfterDeleteResponse = await api.getArticle(
      slugToDelete,
      workerUser.token,
    );
    expect(
      getAfterDeleteResponse.status,
      `Artigo ${slugToDelete} ainda está acessível após exclusão no teardown`,
    ).toBe(404);
  });

  test('acessa diretamente a página do próprio artigo único sem colidir com execuções paralelas', async ({
    api,
    authenticatedPage,
    workerUser,
    homePage,
    articlePage,
  }, testInfo) => {
    const article = buildArticle(testInfo.workerIndex, {
      tagList: ['playwright', 'isolamento-direto'],
    });

    const { status, slug } = await createTrackedArticle(
      api,
      article,
      workerUser.token,
      testInfo,
    );

    expect(status).toBe(201);
    expect(slug).toBeTruthy();

    const createdSlug = slug ?? '';
    await articlePage.goto(createdSlug);

    await expect(authenticatedPage).toHaveURL(`/article/${createdSlug}`);
    await expect(homePage.profileLink(workerUser.username)).toBeVisible();
    await expect(articlePage.titleHeading).toHaveText(article.title);
    await expect(articlePage.bodyContent).toContainText(article.body);
    await expect(articlePage.authorLink(workerUser.username)).toBeVisible();
  });

  test('localiza e abre o próprio artigo único no Global Feed em paralelo sem colisão', async ({
    api,
    authenticatedPage,
    workerUser,
    homePage,
    articlePage,
  }, testInfo) => {
    const article = buildArticle(testInfo.workerIndex, {
      tagList: ['playwright', 'isolamento-feed'],
    });

    const { status, slug } = await createTrackedArticle(
      api,
      article,
      workerUser.token,
      testInfo,
    );

    expect(status).toBe(201);
    expect(slug).toBeTruthy();

    await homePage.goto();
    await expect(homePage.profileLink(workerUser.username)).toBeVisible();
    await homePage.openGlobalFeed();

    const preview = homePage.articlePreview(article.title);
    await expect(preview).toBeVisible();
    await expect(
      preview.getByText(article.description, { exact: true }),
    ).toBeVisible();

    await homePage.openArticle(article.title);

    const createdSlug = slug ?? '';
    await expect(authenticatedPage).toHaveURL(`/article/${createdSlug}`);
    await expect(articlePage.titleHeading).toHaveText(article.title);
    await expect(articlePage.bodyContent).toContainText(article.body);
    await expect(articlePage.authorLink(workerUser.username)).toBeVisible();
  });
});
