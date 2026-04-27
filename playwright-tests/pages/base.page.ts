import { Locator, Page } from '@playwright/test';

export abstract class BasePage {
    readonly page: Page;
    readonly cartCount: Locator;
    readonly successMessage: Locator;

    protected constructor(page: Page) {
        this.page = page;
        this.cartCount = page.locator('#cart-count');
        this.successMessage = page.locator('.success-message').first();
    }

    abstract get path(): string;

    async goto(): Promise<void> {
        await this.page.goto(this.path);
    }
}
