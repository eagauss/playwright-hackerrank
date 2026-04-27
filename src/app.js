// Global state
let cart = [];
let products = [];

// DOM elements
const cartCountElement = document.getElementById('cart-count');
const productsGrid = document.getElementById('products-grid');
const cartContent = document.getElementById('cart-content');
const checkoutForm = document.getElementById('checkout-form');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  // Add checkout button event listener
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
      if (cart.length > 0) {
        window.location.href = '/checkout';
      }
    });
  }

  // Load data and render based on current page
  loadData().then(() => {
    if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
      renderProducts();
    } else if (window.location.pathname === '/cart') {
      renderCart();
    } else if (window.location.pathname === '/checkout') {
      renderCheckout();
    }
  });
});

// Load data from API
async function loadData() {
  try {
    // Load products
    const productsResponse = await fetch('/api/products');
    products = await productsResponse.json();

    // Load cart
    const cartResponse = await fetch('/api/cart');
    const cartItems = await cartResponse.json();

    // Transform cart items to match frontend format
    cart = cartItems.map(item => ({
      id: item.productId,
      name: item.product.name,
      price: parseFloat(item.product.price),
      image: item.product.image,
      quantity: item.quantity
    }));

    updateCartCount();
  } catch (error) {
    console.error('Error loading data:', error);
    products = [];
    cart = [];
  }
}

// Render products on main page
function renderProducts() {
  if (!productsGrid) return;

  productsGrid.innerHTML = '';

  products.forEach(product => {
    const productCard = document.createElement('div');
    productCard.setAttribute('data-testid', 'product-card'); // ✅ for Cypress
    productCard.className = "bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow";

    productCard.innerHTML = `
      <img src="${product.image}" alt="${product.name}" 
        class="w-full h-48 object-cover">
      <div class="p-6">
        <h3 class="text-lg text-gray-900 mb-2">${product.name}</h3>
        <p class="text-2xl text-blue-600 mb-4">$${product.price.toFixed(2)}</p>
        <button 
          data-testid="add-to-cart-btn"
          onclick="addToCart(${product.id})"
          class="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white 
                 rounded-lg shadow-md hover:shadow-lg 
                 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors">
          Add to Cart
        </button>
      </div>
    `;

    productsGrid.appendChild(productCard);
  });
}

// Add product to cart
async function addToCart(productId) {
  try {
    const response = await fetch('/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productId, quantity: 1 })
    });

    if (response.ok) {
      // Reload cart data
      await loadData();
      showMessage('Product added to cart!', 'success');
    } else {
      const error = await response.json();
      showMessage(error.error || 'Failed to add product to cart', 'error');
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    showMessage('Failed to add product to cart', 'error');
  }
}

// Remove product from cart
async function removeFromCart(productId) {
  try {
    const response = await fetch(`/api/cart/${productId}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      // Reload cart data
      await loadData();

      if (window.location.pathname === '/cart') {
        renderCart();
      } else if (window.location.pathname === '/checkout') {
        renderCheckout();
      }
    } else {
      const error = await response.json();
      showMessage(error.error || 'Failed to remove item from cart', 'error');
    }
  } catch (error) {
    console.error('Error removing from cart:', error);
    showMessage('Failed to remove item from cart', 'error');
  }
}

// Update product quantity in cart
async function updateQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;

  const newQuantity = item.quantity + change;

  if (newQuantity <= 0) {
    await removeFromCart(productId);
    return;
  }

  try {
    const response = await fetch('/api/cart', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productId, quantity: newQuantity })
    });

    if (response.ok) {
      // Reload cart data
      await loadData();

      if (window.location.pathname === '/cart') {
        renderCart();
      } else if (window.location.pathname === '/checkout') {
        renderCheckout();
      }
    } else {
      const error = await response.json();
      showMessage(error.error || 'Failed to update cart', 'error');
    }
  } catch (error) {
    console.error('Error updating cart:', error);
    showMessage('Failed to update cart', 'error');
  }
}

// No longer needed - cart is managed by API

// Update cart count in header
function updateCartCount() {
  if (cartCountElement) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalItems;
  }
}

// Render cart page
function renderCart() {
  if (!cartContent) return;

  if (cart.length === 0) {
    cartContent.innerHTML = `
      <div class="text-center py-12" data-testid="empty-cart">
        <h3 class="text-xl text-gray-900 mb-2">Your cart is empty</h3>
        <p class="text-gray-600 mb-4">Add some products to get started!</p>
        <a href="/" class="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">Continue Shopping</a>
      </div>
    `;
    updateCartSummary(0, 0, 0);
    return;
  }

  cartContent.innerHTML = '';

  cart.forEach(item => {
    const cartItem = document.createElement('div');
    cartItem.className = 'bg-white rounded-lg shadow-md p-4 flex items-center space-x-4';
    cartItem.setAttribute('data-testid', 'cart-item');
    cartItem.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded">
      <div class="flex-1">
        <div class="text-gray-900">${item.name}</div>
        <div class="text-blue-600 ">$${item.price.toFixed(2)}</div>
      </div>
      <div class="flex items-center space-x-4">
        <div class="flex items-center space-x-2">
          <button class="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center" 
                  onclick="updateQuantity(${item.id}, -1)" data-testid="decrease-quantity">-</button>
          <span class="w-8 text-center" data-testid="quantity">${item.quantity}</span>
          <button class="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center" 
                  onclick="updateQuantity(${item.id}, 1)" data-testid="increase-quantity">+</button>
        </div>
        <button class="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors" 
                onclick="removeFromCart(${item.id})" data-testid="remove-item">Remove</button>
      </div>
    `;
    cartContent.appendChild(cartItem);
  });

  updateCartSummary();
}

// Update cart summary
function updateCartSummary(subtotal = null, tax = null, total = null) {
  if (subtotal === null) {
    subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }
  if (tax === null) {
    tax = subtotal * 0.08; // 8% tax
  }
  if (total === null) {
    total = subtotal + tax;
  }

  const subtotalElement = document.getElementById('subtotal');
  const taxElement = document.getElementById('tax');
  const totalElement = document.getElementById('total');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (subtotalElement) subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
  if (taxElement) taxElement.textContent = `$${tax.toFixed(2)}`;
  if (totalElement) totalElement.textContent = `$${total.toFixed(2)}`;
  if (checkoutBtn) {
    checkoutBtn.disabled = cart.length === 0;
  }
}

// Render checkout page
function renderCheckout() {
  const orderItems = document.getElementById('order-items');
  if (!orderItems) return;

  if (cart.length === 0) {
    window.location.href = '/cart';
    return;
  }

  orderItems.innerHTML = '';

  cart.forEach(item => {
    const orderItem = document.createElement('div');
    orderItem.className = 'flex items-center justify-between py-3 border-b border-gray-200';
    orderItem.setAttribute('data-testid', 'order-item');
    orderItem.innerHTML = `
      <div class="flex items-center space-x-3">
        <img src="${item.image}" alt="${item.name}" class="w-12 h-12 object-cover rounded">
        <div>
          <div class="text-gray-900">${item.name}</div>
          <div class="text-sm text-gray-600">Qty: ${item.quantity}</div>
        </div>
      </div>
      <div class="text-gray-900">$${(item.price * item.quantity).toFixed(2)}</div>
    `;
    orderItems.appendChild(orderItem);
  });

  updateOrderSummary();
}

// Update order summary
function updateOrderSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.08;
  const shipping = 9.99;
  const total = subtotal + tax + shipping;

  const subtotalElement = document.getElementById('order-subtotal');
  const taxElement = document.getElementById('order-tax');
  const shippingElement = document.getElementById('shipping-cost');
  const totalElement = document.getElementById('order-total');

  if (subtotalElement) subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
  if (taxElement) taxElement.textContent = `$${tax.toFixed(2)}`;
  if (shippingElement) shippingElement.textContent = `$${shipping.toFixed(2)}`;
  if (totalElement) totalElement.textContent = `$${total.toFixed(2)}`;
}

// Handle checkout form submission
if (checkoutForm) {
  checkoutForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const formData = new FormData(checkoutForm);
    const shippingInfo = {
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      email: formData.get('email'),
      address: formData.get('address'),
      city: formData.get('city'),
      zipCode: formData.get('zipCode'),
      cardNumber: formData.get('cardNumber'),
      expiryDate: formData.get('expiryDate'),
      cvv: formData.get('cvv')
    };

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08;
    const shipping = 9.99;
    const total = subtotal + tax + shipping;

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cart,
          total: total,
          shippingInfo: shippingInfo
        })
      });

      const result = await response.json();

      if (result.success) {
        // Hide the entire checkout grid (both order summary and form)
        const checkoutGrid = document.querySelector('.grid.grid-cols-1.lg\\:grid-cols-2');
        if (checkoutGrid) {
          checkoutGrid.style.display = 'none';
        }

        // Clear the form
        checkoutForm.reset();

        // Clear the order items display
        const orderItems = document.getElementById('order-items');
        if (orderItems) {
          orderItems.innerHTML = '';
        }

        // Show success message at the top
        showMessage('Order placed', 'success');

        // Reload cart data (should be empty after order)
        await loadData();
      } else {
        showMessage('Failed to place order. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      showMessage('Failed to place order. Please try again.', 'error');
    }
  });
}

// Show message to user
function showMessage(message, type = 'info') {
  // Remove existing messages
  const existingMessage = document.querySelector('.success-message, .error-message');
  if (existingMessage) {
    existingMessage.remove();
  }

  const messageDiv = document.createElement('div');
  messageDiv.className = type === 'success'
    ? 'success-message bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-lg mb-6 text-center font-semibold text-lg'
    : 'error-message bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg mb-6 text-center font-semibold text-lg';
  messageDiv.textContent = message;

  // Insert at the top of the section
  const section = document.querySelector('section');
  if (section) {
    section.insertBefore(messageDiv, section.firstChild);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.remove();
      }
    }, 5000);
  }
}