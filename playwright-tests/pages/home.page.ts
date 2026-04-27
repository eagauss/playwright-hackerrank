import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
    readonly addToCartButtons: Locator;

    constructor(page: Page) {
        super(page);
        this.addToCartButtons = page.locator('[data-testid="add-to-cart-btn"]');
    }

    get path(): string {
        return '/';
    }

    async addFirstProduct(): Promise<void> {
        await this.addToCartButtons.first().click();
    }
}
