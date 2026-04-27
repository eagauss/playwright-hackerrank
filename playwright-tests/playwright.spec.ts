import { test, expect } from '@playwright/test';
import { HomePage } from './pages/home.page';
import { CartPage } from './pages/cart.page';
import { CheckoutPage, CheckoutDetails } from './pages/checkout.page';
import { CartApi, parseMoney } from './utils/cart-api';
import customer from './data/checkout-customer.json';
import cartFixtures from './data/cart-fixtures.json';
import messages from './data/expected-messages.json';

const checkoutDetails = customer as CheckoutDetails;

test.describe.serial('E-commerce Application Flows', () => {
    test.beforeEach(async ({ page, request }) => {
        const cartApi = new CartApi(request);
        await cartApi.clear();

        const home = new HomePage(page);
        await home.goto();
        await expect(home.addToCartButtons.first()).toBeVisible();
        await expect(home.cartCount).toHaveText(cartFixtures.emptyCartCount);
    });

    test.describe.serial('Add to Cart Process', () => {
        test('should add products to cart and update cart count', async ({ page }) => {
            const home = new HomePage(page);
            await home.addFirstProduct();

            await expect(home.successMessage).toBeVisible();
            await expect(home.successMessage).toContainText(new RegExp(messages.addedToCart, 'i'));
            await expect(home.cartCount).toHaveText(String(cartFixtures.initialQuantity));
        });
    });

    test.describe.serial('Cart to Checkout Navigation', () => {
        test.beforeEach(async ({ request }) => {
            await new CartApi(request).addItem(cartFixtures.defaultProductId, cartFixtures.initialQuantity);
        });

        test('should increase quantities in cart', async ({ page }) => {
            const cart = new CartPage(page);
            await cart.goto();

            const item = cart.firstItem();
            await expect(item.row).toBeVisible();
            await expect(item.quantity).toHaveText(String(cartFixtures.initialQuantity));

            const initialSubtotal = parseMoney(await cart.subtotal.textContent());

            await item.increase.click();

            await expect(cart.firstItem().quantity).toHaveText(String(cartFixtures.increasedQuantity));
            await expect(cart.cartCount).toHaveText(String(cartFixtures.increasedQuantity));

            await expect.poll(async () => parseMoney(await cart.subtotal.textContent()))
                .toBeCloseTo(initialSubtotal * cartFixtures.increasedQuantity, 2);

            const subtotal = parseMoney(await cart.subtotal.textContent());
            const tax = parseMoney(await cart.tax.textContent());
            const total = parseMoney(await cart.total.textContent());
            expect(total).toBeCloseTo(subtotal + tax, 2);
        });

        test('should decrease quantities in cart', async ({ page, request }) => {
            await new CartApi(request).addItem(cartFixtures.defaultProductId, cartFixtures.initialQuantity);

            const cart = new CartPage(page);
            await cart.goto();

            const item = cart.firstItem();
            await expect(item.quantity).toHaveText(String(cartFixtures.increasedQuantity));

            await item.decrease.click();

            await expect(cart.firstItem().quantity).toHaveText(String(cartFixtures.initialQuantity));
            await expect(cart.cartCount).toHaveText(String(cartFixtures.initialQuantity));
        });
    });

    test.describe.serial('Place Order Process', () => {
        test.beforeEach(async ({ page, request }) => {
            await new CartApi(request).addItem(cartFixtures.defaultProductId, cartFixtures.initialQuantity);
            const checkout = new CheckoutPage(page);
            await checkout.goto();
            await expect(checkout.form).toBeVisible();
        });

        test('should place order successfully', async ({ page }) => {
            const checkout = new CheckoutPage(page);
            await checkout.fill(checkoutDetails);

            const [response] = await checkout.placeOrder();
            expect(response.ok()).toBeTruthy();

            await expect(checkout.successMessage).toBeVisible();
            await expect(checkout.successMessage).toContainText(new RegExp(messages.orderPlaced, 'i'));
        });
    });
});
