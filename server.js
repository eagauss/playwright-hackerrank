const express = require("express");
const app = express();
const path = require("path");

const PORT = 8000;

// Import database models and API routes
const { initializeDatabase } = require('.');
const apiRoutes = require('./src/routes/api');

app.use(express.static(path.join(__dirname, "src/assets")));
app.use(express.static(path.join(__dirname, "src")));
app.use("/dist", express.static(path.join(__dirname, "dist")));
app.use("/dist/assets", express.static(path.join(__dirname, "src/assets")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/src/index.html");
});

app.get("/cart", (req, res) => {
  res.sendFile(__dirname + "/src/cart.html");
});

app.get("/checkout", (req, res) => {
  res.sendFile(__dirname + "/src/checkout.html");
});

// API routes
app.use("/api", apiRoutes);

// Initialize database and start server
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`E-commerce server running at http://0.0.0.0:${PORT}`);
      console.log('Database initialized with in-memory SQLite');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
