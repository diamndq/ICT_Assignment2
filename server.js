const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = 3000;

const pool = new Pool({
  user: "postgres",
  password: "postgres",
  host: "localhost",
  port: 5432,
  database: "bookshop",
});

pool.on("error", (err) => console.error("Unexpected PostgreSQL pool error:", err.message));

app.use(express.json());
app.use(express.static("public"));

const isText = (v) => typeof v === "string" && v.trim().length > 0;
const isEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isValidPrice = (v) => typeof v === "number" && Number.isFinite(v) && v > 0;
const isValidQuantity = (v) => Number.isInteger(v) && v >= 0;
const parseId = (value) => (/^\d+$/.test(value) && Number(value) <= 2147483647 ? Number(value) : null);

const sendDbError = (res, err) => {
  if (err.code === "23505") return res.status(409).json({ error: "Email already exists" });
  if (err.code === "23503") return res.status(409).json({ error: "Record is used in an order" });
  console.error(err);
  res.status(500).json({ error: "Database error" });
};

function validateCustomer({ name, email, address }) {
  if (!isText(name)) return "name is required";
  if (!isEmail(email)) return "a valid email is required";
  if (!isText(address)) return "address is required";
  return null;
}

function validateEmployee({ name, email, role }) {
  if (!isText(name)) return "name is required";
  if (!isEmail(email)) return "a valid email is required";
  if (!isText(role)) return "role is required";
  return null;
}

function validateProduct({ name, author, genre, price, stock_quantity }) {
  if (!isText(name)) return "name is required";
  if (!isText(author)) return "author is required";
  if (!isText(genre)) return "genre is required";
  if (!isValidPrice(price)) return "price must be a positive number";
  if (!isValidQuantity(stock_quantity)) return "stock_quantity must be a non-negative integer";
  return null;
}

app.get("/api/customers", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM customers ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.get("/api/customers/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Customer not found" });

    const result = await pool.query("SELECT * FROM customers WHERE id = $1", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Customer not found" });

    res.json(result.rows[0]);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.post("/api/customers", async (req, res) => {
  try {
    const error = validateCustomer(req.body ?? {});
    if (error) return res.status(400).json({ error });

    const { name, email, address } = req.body;
    const result = await pool.query(
      "INSERT INTO customers (name, email, address) VALUES ($1, $2, $3) RETURNING *",
      [name.trim(), email.trim(), address.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.put("/api/customers/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Customer not found" });

    const error = validateCustomer(req.body ?? {});
    if (error) return res.status(400).json({ error });

    const { name, email, address } = req.body;
    const result = await pool.query(
      "UPDATE customers SET name = $1, email = $2, address = $3 WHERE id = $4 RETURNING *",
      [name.trim(), email.trim(), address.trim(), id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Customer not found" });

    res.json(result.rows[0]);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.delete("/api/customers/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Customer not found" });

    const result = await pool.query("DELETE FROM customers WHERE id = $1 RETURNING *", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Customer not found" });

    res.status(204).end();
  } catch (err) {
    sendDbError(res, err);
  }
});

app.get("/api/employees", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM employees ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.get("/api/employees/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Employee not found" });

    const result = await pool.query("SELECT * FROM employees WHERE id = $1", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Employee not found" });

    res.json(result.rows[0]);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.post("/api/employees", async (req, res) => {
  try {
    const error = validateEmployee(req.body ?? {});
    if (error) return res.status(400).json({ error });

    const { name, email, role } = req.body;
    const result = await pool.query(
      "INSERT INTO employees (name, email, role) VALUES ($1, $2, $3) RETURNING *",
      [name.trim(), email.trim(), role.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.put("/api/employees/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Employee not found" });

    const error = validateEmployee(req.body ?? {});
    if (error) return res.status(400).json({ error });

    const { name, email, role } = req.body;
    const result = await pool.query(
      "UPDATE employees SET name = $1, email = $2, role = $3 WHERE id = $4 RETURNING *",
      [name.trim(), email.trim(), role.trim(), id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Employee not found" });

    res.json(result.rows[0]);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.delete("/api/employees/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Employee not found" });

    const result = await pool.query("DELETE FROM employees WHERE id = $1 RETURNING *", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Employee not found" });

    res.status(204).end();
  } catch (err) {
    sendDbError(res, err);
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const error = validateProduct(req.body ?? {});
    if (error) return res.status(400).json({ error });

    const { name, author, genre, price, stock_quantity } = req.body;
    const result = await pool.query(
      `INSERT INTO products (name, author, genre, price, stock_quantity)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name.trim(), author.trim(), genre.trim(), price, stock_quantity]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.patch("/api/products/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Product not found" });

    const { stock_quantity } = req.body ?? {};
    if (!isValidQuantity(stock_quantity))
      return res.status(400).json({ error: "stock_quantity must be a non-negative integer" });

    const result = await pool.query(
      "UPDATE products SET stock_quantity = $1 WHERE id = $2 RETURNING *",
      [stock_quantity, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Product not found" });

    res.json(result.rows[0]);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Product not found" });

    const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING *", [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Product not found" });

    res.status(204).end();
  } catch (err) {
    sendDbError(res, err);
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT orders.id, orders.customer_id, customers.name AS customer_name,
              orders.order_date, orders.total_amount
       FROM orders
       JOIN customers ON customers.id = orders.customer_id
       ORDER BY orders.id ASC`
    );
    res.json(result.rows);
  } catch (err) {
    sendDbError(res, err);
  }
});

app.get("/api/orders/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.status(404).json({ error: "Order not found" });

    const orderResult = await pool.query(
      `SELECT orders.id, orders.customer_id, customers.name AS customer_name,
              orders.order_date, orders.total_amount
       FROM orders
       JOIN customers ON customers.id = orders.customer_id
       WHERE orders.id = $1`,
      [id]
    );
    if (orderResult.rows.length === 0) return res.status(404).json({ error: "Order not found" });

    const itemsResult = await pool.query(
      `SELECT order_items.product_id, products.name, order_items.quantity, order_items.unit_price,
              order_items.quantity * order_items.unit_price AS subtotal
       FROM order_items
       JOIN products ON products.id = order_items.product_id
       WHERE order_items.order_id = $1`,
      [id]
    );

    res.json({ ...orderResult.rows[0], items: itemsResult.rows });
  } catch (err) {
    sendDbError(res, err);
  }
});

app.post("/api/orders", async (req, res) => {
  const { customer_id, items } = req.body ?? {};

  if (!Number.isInteger(customer_id) || !Array.isArray(items) || items.length === 0)
    return res.status(400).json({ error: "customer_id and a non-empty items array are required" });

  for (const item of items) {
    if (!Number.isInteger(item.product_id) || !Number.isInteger(item.quantity) || item.quantity <= 0)
      return res.status(400).json({ error: "each item needs product_id and a positive quantity" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const customer = await client.query("SELECT id FROM customers WHERE id = $1", [customer_id]);
    if (customer.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Customer not found" });
    }

    const order = await client.query("INSERT INTO orders (customer_id) VALUES ($1) RETURNING id", [customer_id]);
    const orderId = order.rows[0].id;
    let total = 0;

    for (const item of items) {
      const productResult = await client.query("SELECT * FROM products WHERE id = $1", [item.product_id]);
      if (productResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ error: `Product ${item.product_id} not found` });
      }

      const product = productResult.rows[0];
      if (product.stock_quantity < item.quantity) {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: `Not enough stock for ${product.name}` });
      }

      await client.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)",
        [orderId, product.id, item.quantity, product.price]
      );
      await client.query("UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2", [
        item.quantity,
        product.id,
      ]);

      total += Number(product.price) * item.quantity;
    }

    const result = await client.query("UPDATE orders SET total_amount = $1 WHERE id = $2 RETURNING *", [
      total,
      orderId,
    ]);

    await client.query("COMMIT");
    res.status(201).json(result.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    sendDbError(res, err);
  } finally {
    client.release();
  }
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
