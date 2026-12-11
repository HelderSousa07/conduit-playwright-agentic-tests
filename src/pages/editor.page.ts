import type { Locator, Page, Response } from '@playwright/test';
import type { CreateArticleInput } from '../api/types';

export class EditorPage {
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly bodyInput: Locator;
  readonly tagsInput: Locator;
  readonly publishButton: Locator;
  readonly errorMessages: Locator;

  constructor(private readonly page: Page) {
    this.titleInput = page.getByPlaceholder('Article Title');
    this.descriptionInput = page.getByPlaceholder("What's this article about?");
    this.bodyInput = page.getByPlaceholder('Write your article (in markdown)');
    this.tagsInput = page.getByPlaceholder('Enter tags');
    this.publishButton = page.getByRole('button', { name: 'Publish Article' });
    // O componente <app-list-errors> renderiza <ul class="error-messages"> sem aria-label
    // nem landmark que o diferencie da lista de navegação.
    this.errorMessages = page.locator('.error-messages').getByRole('listitem');
  }

  tagItem(tag: string): Locator {
    // As tags adicionadas no editor ficam em <div class="tag-list"><span> sem role ARIA próprio.
    return this.page.locator('.tag-list').getByText(tag, { exact: true });
  }

  async fillArticle(article: CreateArticleInput): Promise<void> {
    await this.titleInput.fill(article.title);
    await this.descriptionInput.fill(article.description);
    await this.bodyInput.fill(article.body);

    for (const tag of article.tagList ?? []) {
      await this.tagsInput.fill(tag);
      await this.tagsInput.press('Enter');
    }
  }

  async publish(): Promise<void> {
    await this.publishButton.click();
  }

  async submitAndWaitForResponse(): Promise<Response> {
    const responsePromise = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/api\/articles\/?$/.test(new URL(response.url()).pathname),
    );
    await this.publish();
    return responsePromise;
  }

  async publishAndWaitForResponse(
    article: CreateArticleInput,
  ): Promise<Response> {
    await this.fillArticle(article);
    return this.submitAndWaitForResponse();
  }
}
