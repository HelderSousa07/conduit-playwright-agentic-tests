import type { ArticleResponse } from '../../src/api/types';
import { buildArticle } from '../../src/data/article.factory';
import { expect, test } from '../../src/fixtures';

test.describe('Parte B — Publicação de artigo com autenticação programática', () => {
  let createdSlug: string | undefined;

  test.afterEach(async ({ api, workerUser }) => {
    if (!createdSlug) {
      return;
    }

    const slugToDelete = createdSlug;
    createdSlug = undefined;

    const deleteResponse = await api.deleteArticle(
      slugToDelete,
      workerUser.token,
    );
    expect(
      deleteResponse.status,
      `Falha ao excluir artigo ${slugToDelete} no teardown`,
    ).toBe(204);
  });

  test('publica artigo pela UI com sessão injetada e valida na página do artigo e no Global Feed', async ({
    authenticatedPage,
    workerUser,
    homePage,
    editorPage,
    articlePage,
  }, testInfo) => {
    const article = buildArticle(testInfo.workerIndex);

    await homePage.goto();
    await expect(authenticatedPage).not.toHaveURL(/\/login/);
    await expect(homePage.profileLink(workerUser.username)).toBeVisible();

    await homePage.openNewArticle();
    await expect(authenticatedPage).toHaveURL(/\/editor$/);

    const createResponse = await editorPage.publishAndWaitForResponse(article);
    let createBody: Partial<ArticleResponse> | undefined;
    try {
      createBody = (await createResponse.json()) as Partial<ArticleResponse>;
    } catch {
      createBody = undefined;
    }
    createdSlug = createBody?.article?.slug;

    expect(createResponse.status()).toBe(201);
    expect(createdSlug).toBeTruthy();

    await expect(authenticatedPage).toHaveURL(`/article/${createdSlug}`);
    await expect(articlePage.titleHeading).toHaveText(article.title);
    await expect(articlePage.bodyContent).toContainText(article.body);
    await expect(articlePage.authorLink(workerUser.username)).toBeVisible();

    await homePage.goHome();
    await homePage.openGlobalFeed();

    const preview = homePage.articlePreview(article.title);
    await expect(preview).toBeVisible();
    await expect(
      preview.getByRole('heading', { name: article.title, exact: true }),
    ).toBeVisible();
    await expect(
      preview.getByText(article.description, { exact: true }),
    ).toBeVisible();
  });
});
