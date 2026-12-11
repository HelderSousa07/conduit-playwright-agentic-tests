import type { Locator, Page } from '@playwright/test';

export class ArticlePage {
  readonly titleHeading: Locator;
  readonly bodyContent: Locator;

  constructor(private readonly page: Page) {
    this.titleHeading = page.getByRole('heading', { level: 1 });
    // A SPA renderiza o corpo do artigo via innerHTML dentro de .article-content,
    // sem landmark semântico (<article>/<main>) nem atributo de teste.
    this.bodyContent = page.locator('.article-content');
  }

  async goto(slug: string): Promise<void> {
    await this.page.goto(`/article/${encodeURIComponent(slug)}`);
  }

  authorLink(username: string): Locator {
    // O link do autor se repete na navbar e na barra de ações; .banner restringe
    // ao cabeçalho do artigo na ausência de landmark semântico.
    return this.page
      .locator('.banner')
      .getByRole('link', { name: username });
  }
}
