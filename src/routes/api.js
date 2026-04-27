const express = require('express');
const router = express.Router();
const { Product, CartItem, Order, OrderItem } = require('../..');

// GET /api/products — fetch product list
router.get("/products", async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// POST /api/cart — add item to cart
router.post("/cart", async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Check if product exists
    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if item already exists in cart
    const existingItem = await CartItem.findOne({ where: { productId } });

    if (existingItem) {
      existingItem.quantity += quantity;
      await existingItem.save();
    } else {
      await CartItem.create({ productId, quantity });
    }

    res.json({ success: true, message: 'Item added to cart' });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ error: 'Failed to add item to cart' });
  }
});

// PUT /api/cart — update item quantity
router.put("/cart", async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (quantity <= 0) {
      // Remove item if quantity is 0 or negative
      await CartItem.destroy({ where: { productId } });
      return res.json({ success: true, message: 'Item removed from cart' });
    }

    const cartItem = await CartItem.findOne({ where: { productId } });
    if (!cartItem) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    res.json({ success: true, message: 'Cart updated' });
  } catch (error) {
    console.error('Error updating cart:', error);
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// DELETE /api/cart/:id — remove item
router.delete("/cart/:id", async (req, res) => {
  try {
    const productId = parseInt(req.params.id);

    const deleted = await CartItem.destroy({ where: { productId } });

    if (deleted === 0) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    res.json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    console.error('Error removing from cart:', error);
    res.status(500).json({ error: 'Failed to remove item from cart' });
  }
});

// GET /api/cart — get cart items
router.get("/cart", async (req, res) => {
  try {
    const cartItems = await CartItem.findAll({
      include: [{
        model: Product,
        as: 'product'
      }]
    });

    res.json(cartItems);
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// GET /api/orders — get all orders
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [{
        model: OrderItem,
        as: 'items'
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// POST /api/orders — place order
router.post("/orders", async (req, res) => {
  try {
    const { items, total, shippingInfo } = req.body;
    const orderId = Date.now().toString();

    // Create order
    const order = await Order.create({
      orderId,
      total,
      ...shippingInfo
    });

    // Create order items
    for (const item of items) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.id,
        productName: item.name,
        productPrice: item.price,
        quantity: item.quantity
      });
    }

    // Clear cart after successful order
    await CartItem.destroy({ where: {} });

    res.json({
      success: true,
      orderId,
      message: "Order placed successfully!"
    });
  } catch (error) {
    console.error('Error placing order:', error);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

module.exports = router;
