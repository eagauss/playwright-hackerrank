import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
    readonly items: Locator;
    readonly subtotal: Locator;
    readonly tax: Locator;
    readonly total: Locator;
    readonly checkoutButton: Locator;

    constructor(page: Page) {
        super(page);
        this.items = page.locator('[data-testid="cart-item"]');
        this.subtotal = page.locator('#subtotal');
        this.tax = page.locator('#tax');
        this.total = page.locator('#total');
        this.checkoutButton = page.locator('#checkout-btn');
    }

    get path(): string {
        return '/cart';
    }

    firstItem() {
        const row = this.items.first();
        return {
            row,
            quantity: row.locator('[data-testid="quantity"]'),
            increase: row.locator('[data-testid="increase-quantity"]'),
            decrease: row.locator('[data-testid="decrease-quantity"]'),
        };
    }
}
