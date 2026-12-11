import type { ArticleResponse } from '../../src/api/types';
import { buildArticle } from '../../src/data/article.factory';
import { expect, test } from '../../src/fixtures';

const ISO_8601_DATE_TIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const MAX_CLOCK_SKEW_MS = 60_000;

test.describe('Parte A — Criação e Validação de Contrato de Artigo (API)', () => {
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

  test('cria artigo autenticado retornando status 201 e contrato completo da resposta', async ({
    api,
    workerUser,
  }, testInfo) => {
    const expectedTags = ['playwright', 'contrato'];
    const articleInput = buildArticle(testInfo.workerIndex, {
      tagList: expectedTags,
    });

    const beforeCreateMs = Date.now();
    const createResponse = await api.createArticle(
      articleInput,
      workerUser.token,
    );
    const afterCreateMs = Date.now();

    let createBody: Partial<ArticleResponse> | undefined;
    try {
      createBody = await createResponse.json<Partial<ArticleResponse>>();
    } catch {
      createBody = undefined;
    }
    createdSlug = createBody?.article?.slug;

    expect(createResponse.status).toBe(201);
    expect(createBody).toEqual({
      article: expect.any(Object),
    });

    const createdArticle = createBody?.article;
    expect(createdArticle).toMatchObject({
      slug: expect.any(String),
      title: articleInput.title,
      description: articleInput.description,
      body: articleInput.body,
      tagList: expectedTags.map(() => expect.any(String)),
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
      favorited: expect.any(Boolean),
      favoritesCount: expect.any(Number),
      author: {
        username: workerUser.username,
        bio: null,
        image: expect.any(String),
        following: expect.any(Boolean),
      },
    });

    expect(createdArticle?.slug).toMatch(/\S/);
    expect(createdArticle?.tagList).toEqual(
      expect.arrayContaining(expectedTags),
    );

    expect(createdArticle?.createdAt).toMatch(ISO_8601_DATE_TIME);
    const createdAtMs = Date.parse(createdArticle?.createdAt ?? '');
    expect(Number.isNaN(createdAtMs)).toBe(false);
    expect(createdAtMs).toBeGreaterThanOrEqual(
      beforeCreateMs - MAX_CLOCK_SKEW_MS,
    );
    expect(createdAtMs).toBeLessThanOrEqual(afterCreateMs + MAX_CLOCK_SKEW_MS);

    expect(createdArticle?.updatedAt).toMatch(ISO_8601_DATE_TIME);
    expect(Number.isNaN(Date.parse(createdArticle?.updatedAt ?? ''))).toBe(
      false,
    );
  });
});
