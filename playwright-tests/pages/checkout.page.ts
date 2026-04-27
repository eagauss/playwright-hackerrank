import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface CheckoutDetails {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
    city: string;
    zipCode: string;
    cardNumber: string;
    expiryDate: string;
    cvv: string;
}

export class CheckoutPage extends BasePage {
    readonly form: Locator;
    readonly placeOrderButton: Locator;

    constructor(page: Page) {
        super(page);
        this.form = page.locator('#checkout-form');
        this.placeOrderButton = this.form.locator('button[type="submit"]');
    }

    get path(): string {
        return '/checkout';
    }

    async fill(details: CheckoutDetails): Promise<void> {
        await this.page.fill('#firstName', details.firstName);
        await this.page.fill('#lastName', details.lastName);
        await this.page.fill('#email', details.email);
        await this.page.fill('#address', details.address);
        await this.page.fill('#city', details.city);
        await this.page.fill('#zipCode', details.zipCode);
        await this.page.fill('#cardNumber', details.cardNumber);
        await this.page.fill('#expiryDate', details.expiryDate);
        await this.page.fill('#cvv', details.cvv);
    }

    async placeOrder() {
        return Promise.all([
            this.page.waitForResponse(
                r => r.url().includes('/api/orders') && r.request().method() === 'POST',
            ),
            this.placeOrderButton.click(),
        ]);
    }
}
