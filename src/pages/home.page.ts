import type { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly navigation: Locator;
  readonly homeLink: Locator;
  readonly newArticleLink: Locator;
  readonly globalFeedTab: Locator;

  constructor(private readonly page: Page) {
    this.navigation = page.getByRole('navigation');
    this.homeLink = this.navigation.getByRole('link', { name: 'Home' });
    this.newArticleLink = this.navigation.getByRole('link', {
      name: 'New Article',
    });
    // Na SPA Angular, a aba "Global Feed" é um <a> sem atributo href (somente click handler),
    // logo não possui role ARIA "link".
    this.globalFeedTab = page.getByText('Global Feed', { exact: true });
  }

  profileLink(username: string): Locator {
    return this.navigation.getByRole('link', { name: username });
  }

  articlePreview(title: string): Locator {
    return this.page
      .getByRole('link')
      .filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async goHome(): Promise<void> {
    await this.homeLink.click();
  }

  async openNewArticle(): Promise<void> {
    await this.newArticleLink.click();
  }

  async openGlobalFeed(): Promise<void> {
    await this.globalFeedTab.click();
  }

  async openArticle(title: string): Promise<void> {
    await this.articlePreview(title).click();
  }
}
