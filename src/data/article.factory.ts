import { randomUUID } from 'node:crypto';
import type { CreateArticleInput } from '../api/types';

export function buildArticle(
  workerIndex = 0,
  overrides: Partial<CreateArticleInput> = {},
): CreateArticleInput {
  const suffix = `w${workerIndex}-${randomUUID().slice(0, 8)}`;
  return {
    title: `Artigo de teste ${suffix}`,
    description: `Descrição do artigo ${suffix}`,
    body: `Conteúdo do artigo publicado pelo teste automatizado (${suffix}).`,
    tagList: ['playwright'],
    ...overrides,
  };
}
