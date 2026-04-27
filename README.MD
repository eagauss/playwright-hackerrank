# Playwright: E-Commerce Cart

Write comprehensive Playwright test cases for an e-commerce application where users can browse products, manage their cart, and place orders.

The application allows users to:
- Browse a catalog of products with images, names, and prices on the home page.
- Add products to the shopping cart and view real-time cart count updates in the navigation bar.
- Access the cart page to see all selected products and adjust quantities by increasing or decreasing items.
- Complete the checkout process by providing customer details and payment information.
- Receive an order confirmation message once the checkout is successfully completed.

## Application Demo

![The application displays an e-commerce application where users can browse products, manage their cart, and place orders.](https://hrcdn.net/s3_pub/istreet-assets/9Oirr_Tt8iJMu3mvW7wbHw/2191511.gif)

## Implementation Details

Write Playwright end-to-end (E2E) tests to validate the following core functionalities of the application:
- Add products to cart: Click the "Add to Cart" button on product cards to add items to the shopping cart. Verify that the cart count updates correctly and that success messages are displayed.
- Increase quantities: Navigate to the cart page and use the "+" button to increase the quantity of items in the cart. Verify that the quantity updates correctly and that the total price reflects the changes.
- Decrease quantities: On the cart page, use the "-" button to decrease the quantity of items. Verify that the quantities and total price update properly.
- Place orders: Fill out the checkout form with customer details and payment information, then click "Place Order" to complete the purchase. Verify that the order is processed successfully and that the message is displayed.


## Required Test Cases
The following Playwright test cases are required for the application to pass:

| **Test Case**       | **Description**                       |
|---------------------|---------------------------------------|
| Should add products to the cart and update the cart count | Verify that cart count is tracked correctly. Add the first product and verify that the count increases by 1, add the second product and verify that the count increases by 2, add the same product again and verify that the count increases by 3 from the initial count. Also verify that success messages appear. |
| Should increase quantities in the cart | Navigate to the cart page, find the first cart item, get its current quantity, click the + button, and verify that the quantity increases by 1. |
| Should decrease quantities in the cart | Navigate to the cart page, find the first cart item, get its current quantity, click the - button, and verify that the quantity decreases by 1. |
| Should place the order successfully | Add items to the cart, navigate to checkout, fill out all form fields (name, email, address, payment details), submit the form, and verify that the success message appears. |

## Commands

- Run:

```bash
npm start
```

- Install:

```bash
npm install && npx playwright install
```

- Test:

```bash
npm test
```

## Read-Only Files

- `src/*`
- `test/playwright-validation.test.js`

## Environment

- Node Version: 22.18
- Playwright Version: 1.55.0
- Default Port: 8000
