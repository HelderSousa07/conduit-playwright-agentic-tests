import type {
  ApiMessageErrorResponse,
  ArticleResponse,
} from '../../src/api/types';
import { buildArticle } from '../../src/data/article.factory';
import { expect, test } from '../../src/fixtures';

test.describe('Parte A — Segurança e Controle de Acesso (API)', () => {
  let createdSlug: string | undefined;
  let cleanupToken: string | undefined;

  test.afterEach(async ({ api }) => {
    if (!createdSlug || !cleanupToken) {
      return;
    }

    const slugToDelete = createdSlug;
    const token = cleanupToken;
    createdSlug = undefined;
    cleanupToken = undefined;

    const deleteResponse = await api.deleteArticle(slugToDelete, token);
    expect(
      deleteResponse.status,
      `Falha ao excluir artigo ${slugToDelete} no teardown`,
    ).toBe(204);
  });

  test('bloqueia criação de artigo sem token com 401 e não cria o recurso', async ({
    api,
  }, testInfo) => {
    const article = buildArticle(testInfo.workerIndex);

    const createResponse = await api.createArticle(article);
    expect(createResponse.status).toBe(401);

    const errorBody = await createResponse.json<
      ApiMessageErrorResponse & Record<string, unknown>
    >();
    expect(errorBody).toMatchObject({
      status: 'error',
      message: expect.any(String),
    });
    expect(errorBody).not.toHaveProperty('article');

    const listResponse = await api.listArticles({ limit: 50 });
    expect(listResponse.status).toBe(200);

    const listBody = await listResponse.json();
    const titles = listBody.articles.map((item) => item.title);
    expect(titles).not.toContain(article.title);
  });

  test('bloqueia exclusão de artigo sem token com 401 e preserva o recurso existente', async ({
    api,
    workerUser,
  }, testInfo) => {
    const article = buildArticle(testInfo.workerIndex);

    const createResponse = await api.createArticle(article, workerUser.token);
    let createBody: Partial<ArticleResponse> | undefined;
    try {
      createBody = await createResponse.json<Partial<ArticleResponse>>();
    } catch {
      createBody = undefined;
    }

    const slug = createBody?.article?.slug ?? '';
    createdSlug = slug || undefined;
    cleanupToken = workerUser.token;

    expect(createResponse.status).toBe(201);
    expect(slug).not.toBe('');

    const deleteResponse = await api.deleteArticle(slug);
    expect(deleteResponse.status).toBe(401);

    const errorBody = await deleteResponse.json<ApiMessageErrorResponse>();
    expect(errorBody).toMatchObject({
      status: 'error',
      message: expect.any(String),
    });

    const getResponse = await api.getArticle(slug);
    expect(getResponse.status).toBe(200);

    const getBody = await getResponse.json();
    expect(getBody.article).toMatchObject({
      slug,
      title: article.title,
      description: article.description,
      body: article.body,
      author: {
        username: workerUser.username,
      },
    });
  });
});
