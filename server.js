const express = require("express");
const fs = require("fs");
const app = express();

app.use(express.json());

const FILE_PATH = "./products.json";

// Helper function to read products file
function readProducts() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      fs.writeFileSync(FILE_PATH, "[]"); // create empty array if file not found
    }
    const data = fs.readFileSync(FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
}

// Helper function to write products to file
function writeProducts(products) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(products, null, 2));
}

// ✅ GET /products → return all products
app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});

// ✅ GET /products/instock → return only products where inStock = true
app.get("/products/instock", (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter((p) => p.inStock);
  res.json(inStockProducts);
});

// ✅ POST /products → add new product
app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || price == null || inStock == null) {
    return res.status(400).json({ message: "Invalid input fields" });
  }

  const products = readProducts();
  const newId = products.length > 0 ? products[products.length - 1].id + 1 : 1;
  const newProduct = { id: newId, name, price, inStock };

  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

// ✅ PUT /products/:id → update product details
app.put("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, inStock } = req.body;

  const products = readProducts();
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  // Update only provided fields
  if (name !== undefined) products[index].name = name;
  if (price !== undefined) products[index].price = price;
  if (inStock !== undefined) products[index].inStock = inStock;

  writeProducts(products);
  res.json(products[index]);
});

// ✅ DELETE /products/:id → delete a product
app.delete("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const products = readProducts();
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  products.splice(index, 1);
  writeProducts(products);

  res.json({ message: `Product with id ${id} deleted successfully.` });
});

// ✅ Handle invalid routes
app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
