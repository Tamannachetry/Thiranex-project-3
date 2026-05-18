import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { dbRun, dbGet, dbAll } from './database.js';
import { authenticateToken, requireAdmin } from './middleware/auth.js';

const app = express();
const PORT = 5000;
const JWT_SECRET = 'super_secret_jwt_key_999';

// Middleware
app.use(cors());
app.use(express.json());

// Log incoming requests for debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ==========================================
// 1. AUTHENTICATION & USER MANAGEMENT
// ==========================================

// Register
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields (username, email, password) are required.' });
  }

  try {
    // Check if user already exists
    const existingUser = await dbGet('SELECT * FROM users WHERE email = ? OR username = ?', [email, username]);
    if (existingUser) {
      return res.status(400).json({ message: 'Username or Email is already registered.' });
    }

    // Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert User
    const result = await dbRun(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, 'user']
    );

    // Create Token
    const token = jwt.sign(
      { id: result.id, username, email, role: 'user' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: { id: result.id, username, email, role: 'user' }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Database registration failed.' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Incorrect password.' });
    }

    // Create Token
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

// Get Current User Profile
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, username, email, role FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Database fetch error.' });
  }
});


// ==========================================
// 2. PRODUCT MANAGEMENT (PUBLIC + ADMIN)
// ==========================================

// Get All Products
app.get('/api/products', async (req, res) => {
  try {
    const products = await dbAll('SELECT * FROM products');
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch products.' });
  }
});

// Get Product by ID
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await dbGet('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch product.' });
  }
});

// Create Product (Admin Only)
app.post('/api/products', authenticateToken, requireAdmin, async (req, res) => {
  const { name, description, price, image_url, category, stock } = req.body;

  if (!name || !description || price === undefined || !image_url || !category || stock === undefined) {
    return res.status(400).json({ message: 'All product fields are required.' });
  }

  try {
    const result = await dbRun(
      'INSERT INTO products (name, description, price, image_url, category, stock) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description, Number(price), image_url, category, Number(stock)]
    );
    res.status(201).json({
      message: 'Product created successfully!',
      product: { id: result.id, name, description, price, image_url, category, stock }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create product.' });
  }
});

// Update Product (Admin Only)
app.put('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { name, description, price, image_url, category, stock } = req.body;

  if (!name || !description || price === undefined || !image_url || !category || stock === undefined) {
    return res.status(400).json({ message: 'All product fields are required.' });
  }

  try {
    const product = await dbGet('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await dbRun(
      'UPDATE products SET name = ?, description = ?, price = ?, image_url = ?, category = ?, stock = ? WHERE id = ?',
      [name, description, Number(price), image_url, category, Number(stock), req.params.id]
    );

    res.json({
      message: 'Product updated successfully!',
      product: { id: Number(req.params.id), name, description, price, image_url, category, stock }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update product.' });
  }
});

// Delete Product (Admin Only)
app.delete('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await dbGet('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await dbRun('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete product.' });
  }
});


// ==========================================
// 3. ORDER MANAGEMENT & TRACKING
// ==========================================

// Create Order (User Checkout)
app.post('/api/orders', authenticateToken, async (req, res) => {
  const { cartItems, shippingAddress } = req.body;

  if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0 || !shippingAddress) {
    return res.status(400).json({ message: 'Cart items and shipping address are required.' });
  }

  try {
    let totalAmount = 0;
    const validatedItems = [];

    // Verify stock and price for every item
    for (const item of cartItems) {
      const product = await dbGet('SELECT * FROM products WHERE id = ?', [item.id]);
      if (!product) {
        return res.status(404).json({ message: `Product "${item.name}" not found.` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for product "${product.name}". Available stock: ${product.stock}`
        });
      }

      totalAmount += product.price * item.quantity;
      validatedItems.push({
        product_id: product.id,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
        currentStock: product.stock
      });
    }

    const createdAt = new Date().toISOString();

    // 1. Insert Order
    const orderResult = await dbRun(
      'INSERT INTO orders (user_id, total_amount, status, shipping_address, created_at) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, totalAmount, 'pending', shippingAddress, createdAt]
    );
    const orderId = orderResult.id;

    // 2. Insert Order Items & Update Stock
    for (const item of validatedItems) {
      // Insert item
      await dbRun(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );

      // Deduct stock
      const newStock = item.currentStock - item.quantity;
      await dbRun('UPDATE products SET stock = ? WHERE id = ?', [newStock, item.product_id]);
    }

    res.status(201).json({
      message: 'Order placed successfully!',
      orderId,
      totalAmount
    });
  } catch (err) {
    console.error('Order checkout error:', err);
    res.status(500).json({ message: 'Failed to process checkout order.' });
  }
});

// Get User's Own Orders
app.get('/api/orders/my-orders', authenticateToken, async (req, res) => {
  try {
    const orders = await dbAll(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    // Fetch items for each order
    const populatedOrders = [];
    for (const order of orders) {
      const items = await dbAll(`
        SELECT oi.*, p.name as product_name, p.image_url 
        FROM order_items oi 
        JOIN products p ON oi.product_id = p.id 
        WHERE oi.order_id = ?
      `, [order.id]);
      populatedOrders.push({ ...order, items });
    }

    res.json(populatedOrders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your orders.' });
  }
});

// Get All Orders (Admin Only)
app.get('/api/orders', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const orders = await dbAll(`
      SELECT o.*, u.username, u.email 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC
    `);

    const populatedOrders = [];
    for (const order of orders) {
      const items = await dbAll(`
        SELECT oi.*, p.name as product_name, p.image_url 
        FROM order_items oi 
        JOIN products p ON oi.product_id = p.id 
        WHERE oi.order_id = ?
      `, [order.id]);
      populatedOrders.push({ ...order, items });
    }

    res.json(populatedOrders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch all orders.' });
  }
});

// Get Order Details by ID (Admin or Order Owner)
app.get('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    const order = await dbGet(`
      SELECT o.*, u.username, u.email 
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `, [req.params.id]);

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Verify ownership or admin access
    if (req.user.role !== 'admin' && req.user.id !== order.user_id) {
      return res.status(403).json({ message: 'Access Denied: You do not own this order.' });
    }

    const items = await dbAll(`
      SELECT oi.*, p.name as product_name, p.image_url, p.category 
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = ?
    `, [order.id]);

    res.json({ ...order, items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch order details.' });
  }
});

// Update Order Status (Admin Only)
app.put('/api/orders/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Status is required.' });
  }

  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const order = await dbGet('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    await dbRun('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: `Order status updated to "${status}" successfully.`, orderId: req.params.id, status });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update order status.' });
  }
});


// Start Server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
