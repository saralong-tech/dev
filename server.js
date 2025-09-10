const path = require('path');
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 3000; // backend will run on http://localhost:3000

// 🟢 change these to your MySQL credentials
const db = mysql.createConnection({
  host: "localhost",
  user: "root",     
  password: "",     
  database: "angular_crud"
});

// connect MySQL
db.connect(err => {
  if (err) {
    console.error("❌ MySQL error:", err.message);
    process.exit(1);
  }
  console.log("✅ MySQL Connected...");
});

// --- API Routes ---

// Get all products
app.get("/api/products", (req, res) => {
  db.query("SELECT * FROM product", (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
});

// Add product
app.post("/api/products", (req, res) => {
  const { name, price, quantity } = req.body;
  db.query("INSERT INTO product (name, price, quantity) VALUES (?,?,?)",
    [name, price, quantity],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send({ message: "Product added", id: result.insertId });
    });
});

// Update product
app.put("/api/products/:id", (req, res) => {
  const { name, price, quantity } = req.body;
  db.query("UPDATE product SET name=?, price=?, quantity=? WHERE id=?",
    [name, price, quantity, req.params.id],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send({ message: "Product updated" });
    });
});

// Delete product
app.delete("/api/products/:id", (req, res) => {
  db.query("DELETE FROM product WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.send({ message: "Product deleted" });
  });
});

// Summary for Dashboard
app.get("/api/summary", (req, res) => {
  db.query("SELECT COUNT(*) as totalProducts, SUM(price*quantity) as totalValue, SUM(quantity) as totalQuantity FROM product",
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send(result[0]);
    });
});

// Serve Angular frontend
app.use(express.static(path.join(__dirname, 'dist/frontend')));

// Catch-all for Angular routes
app.use((req, res, next) => {
  res.sendFile(path.join(__dirname, 'dist/frontend/index.html'));
});

/*
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/frontend/index.html'));
});

app.get('/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/frontend/index.html'));
});
*/
// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});
