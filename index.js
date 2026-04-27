const { Sequelize } = require('sequelize');
const path = require('path');

// Using in-memory SQLite DB
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: ':memory:',
  logging: false,
});
// Import models
const Product = require('./src/models/Product')(sequelize);
const CartItem = require('./src/models/CartItem')(sequelize);
const Order = require('./src/models/Order')(sequelize);
const OrderItem = require('./src/models/OrderItem')(sequelize);

// Define associations
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
CartItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// Initialize database and seed data
async function initializeDatabase() {
  try {
    await sequelize.sync({ force: true });

    await Product.bulkCreate([
      { id: 1, name: "Wireless Headphones", price: 99.99, image: "https://codingchai-question-images.s3.ap-south-1.amazonaws.com/images/1757091460282_1d5eafb8_wireless-headphones.jpg" },
      { id: 2, name: "Smart Watch", price: 199.99, image: "https://codingchai-question-images.s3.ap-south-1.amazonaws.com/images/1757091557987_cac0b83f_smart-watch.jpg" },
      { id: 3, name: "Bluetooth Speaker", price: 79.99, image: "https://codingchai-question-images.s3.ap-south-1.amazonaws.com/images/1757091616046_205c1d70_bluetooth-speaker.jpg" },
      { id: 4, name: "Phone Case", price: 29.99, image: "https://codingchai-question-images.s3.ap-south-1.amazonaws.com/images/1757091667419_d259fa1e_phone-case.jpg" },
      { id: 5, name: "USB Cable", price: 19.99, image: "https://codingchai-question-images.s3.ap-south-1.amazonaws.com/images/1757091724976_b47711c9_usb.jpg" },
      { id: 6, name: "Power Bank", price: 49.99, image: "https://codingchai-question-images.s3.ap-south-1.amazonaws.com/images/1757091805178_47c625a5_power-bank.jpg" }
    ]);

    console.log('✅ Database initialized successfully with seed data');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
  }
}

module.exports = {
  sequelize,
  Product,
  CartItem,
  Order,
  OrderItem,
  initializeDatabase
};
