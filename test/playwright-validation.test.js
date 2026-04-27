const { expect } = require('chai');
const { spawn } = require('child_process');
const fetch = require('node-fetch');


// Helper function to start server
function startServer() {
  return new Promise((resolve, reject) => {
    const server = spawn('npm', ['start'], { stdio: 'pipe', detached: false });

    let serverReady = false;
    let checkAttempts = 0;
    const maxAttempts = 30; // 30 seconds total

    const checkServer = async () => {
      if (serverReady) return;

      try {
        const response = await fetch('http://0.0.0.0:8000/api/cart');
        if (response.ok) {
          serverReady = true;
          resolve(server);
          return;
        }
      } catch (error) {
        // Server not ready yet
      }

      checkAttempts++;
      if (checkAttempts >= maxAttempts) {
        reject(new Error('Server failed to start within 30 seconds'));
        return;
      }

      setTimeout(checkServer, 1000);
    };

    // Start checking after 2 seconds
    setTimeout(checkServer, 2000);

    server.on('error', reject);
  });
}

// Helper function to run specific Playwright test
function runSpecificPlaywrightTest(testName) {
  return new Promise((resolve, reject) => {
    const playwright = spawn('npx', [
      'playwright',
      'test',
      '--grep',
      testName,
      'playwright-tests/playwright.spec.ts'
    ], {
      stdio: 'pipe'
    });

    let stdout = '';
    playwright.stdout.on('data', (data) => { stdout += data.toString(); });
    playwright.stderr.on('data', (data) => { stdout += data.toString(); });

    playwright.on('close', (code) => { resolve({ success: code === 0, stdout }); });
    playwright.on('error', reject);
  });
}


describe('Playwright Cart Validation', () => {
  let server;
  const baseUrl = 'http://0.0.0.0:8000';

  before(async function() {
    this.timeout(35000);
    console.log('Starting server...');
    try {
      server = await startServer();
      console.log('Server started successfully');
    } catch (error) {
      console.error('Failed to start server:', error);
      throw error;
    }
  });

  after(async function() {
    if (server) {
      server.kill('SIGTERM');
      // Wait a bit for graceful shutdown
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Force kill if still running
      if (!server.killed) {
        server.kill('SIGKILL');
      }
    }
    // Ensure process exits
    setTimeout(() => process.exit(0), 2000);
  });

  // Helper function to clear cart
  async function clearCart() {
    try {
      const response = await fetch(`${baseUrl}/api/cart`);
      if (!response.ok) {
        console.log('Cart API not available yet, skipping clear');
        return;
      }
      const cartData = await response.json();
      for (const item of cartData) {
        await fetch(`${baseUrl}/api/cart/${item.productId}`, {
          method: 'DELETE'
        });
      }
    } catch (error) {
      console.log('Error clearing cart (non-critical):', error.message);
      // Silently handle cart clearing errors
    }
  }

  it('should verify items are added to cart after "add products to cart" Playwright test', async function() {
    this.timeout(30000);

    // Clear cart first
    await clearCart();

    // Run specific Playwright test
    const result = await runSpecificPlaywrightTest('should add products to cart and update cart count');

    // Wait for any pending operations
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Check cart API
    const response = await fetch(`${baseUrl}/api/cart`);
    const cartData = await response.json();

    // Fail if cart is empty
    expect(cartData.length).to.be.greaterThan(0);
  });

  it('should verify quantities increase after "increase quantities" Playwright test', async function() {
    this.timeout(30000);

    // Clear cart and add initial items
    await clearCart();
    await fetch(`${baseUrl}/api/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 1, quantity: 1 })
    });

    // Get initial quantity
    let response = await fetch(`${baseUrl}/api/cart`);
    let cartData = await response.json();
    const initialQuantity = cartData.reduce((sum, item) => sum + item.quantity, 0);

    // Run specific Playwright test for updating quantities
    const result = await runSpecificPlaywrightTest('should increase quantities in cart');

    // Wait for any pending operations
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Check cart API again
    response = await fetch(`${baseUrl}/api/cart`);
    cartData = await response.json();
    const finalQuantity = cartData.reduce((sum, item) => sum + item.quantity, 0);

    expect(finalQuantity).to.be.greaterThan(initialQuantity);
  });

  it('should verify quantities decrease after "decrease quantities" Playwright test', async function() {
    this.timeout(30000);

    // Clear cart - the Playwright beforeEach will add items automatically
    await clearCart();

    // Run specific Playwright test for decreasing quantities
    const result = await runSpecificPlaywrightTest('should decrease quantities in cart');

    // Wait for any pending operations
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Check cart API - should have items from beforeEach minus the decreased quantity
    const response = await fetch(`${baseUrl}/api/cart`);
    const cartData = await response.json();
    const finalQuantity = cartData.reduce((sum, item) => sum + item.quantity, 0);

    expect(finalQuantity).to.be.greaterThan(0, 'Should have some items in cart');
    expect(finalQuantity).to.be.lessThan(4);
  });

  it('should verify order is placed after "place order successfully" Playwright test', async function() {
    this.timeout(45000);

    // Clear cart and add initial items for order
    await clearCart();
    await fetch(`${baseUrl}/api/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 1, quantity: 1 })
    });

    // Get initial orders count
    const initialOrdersResponse = await fetch(`${baseUrl}/api/orders`);
    const initialOrders = await initialOrdersResponse.json();
    const initialOrderCount = initialOrders.length;

    // Run specific Playwright test for placing order
    const result = await runSpecificPlaywrightTest('should place order successfully');

    // Wait for any pending operations
    await new Promise(resolve => setTimeout(resolve, 3000));

    const ordersResponse = await fetch(`${baseUrl}/api/orders`);
    const ordersData = await ordersResponse.json();

    expect(ordersData.length).to.be.greaterThan(initialOrderCount);

    const latestOrder = ordersData[0];
    expect(latestOrder).to.have.property('orderId');
    expect(latestOrder).to.have.property('total');
    expect(latestOrder).to.have.property('firstName');
    expect(latestOrder).to.have.property('items');
    expect(latestOrder.items).to.be.an('array');
    expect(latestOrder.items.length).to.be.greaterThan(0);
  });

});
