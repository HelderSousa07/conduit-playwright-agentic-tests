import type { Locator, Page, Response } from '@playwright/test';
import type { CreateArticleInput } from '../api/types';

export class EditorPage {
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly bodyInput: Locator;
  readonly tagsInput: Locator;
  readonly publishButton: Locator;

  constructor(private readonly page: Page) {
    this.titleInput = page.getByPlaceholder('Article Title');
    this.descriptionInput = page.getByPlaceholder("What's this article about?");
    this.bodyInput = page.getByPlaceholder('Write your article (in markdown)');
    this.tagsInput = page.getByPlaceholder('Enter tags');
    this.publishButton = page.getByRole('button', { name: 'Publish Article' });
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

  async publishAndWaitForResponse(
    article: CreateArticleInput,
  ): Promise<Response> {
    await this.fillArticle(article);
    const responsePromise = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/api\/articles\/?$/.test(new URL(response.url()).pathname),
    );
    await this.publish();
    return responsePromise;
  }
}
