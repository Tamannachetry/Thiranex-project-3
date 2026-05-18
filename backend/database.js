import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'shop.json');

// Memory cache of our database state
let dbData = {
  users: [],
  products: [],
  orders: [],
  order_items: []
};

// Helper: Save memory state to shop.json file
const saveToFile = () => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to shop.json file:', err);
  }
};

// Helper: Load state from shop.json file or initialize it
const loadFromFile = async () => {
  try {
    if (fs.existsSync(dbPath)) {
      const content = fs.readFileSync(dbPath, 'utf-8');
      dbData = JSON.parse(content);
      console.log('Loaded shop.json successfully. Database is active.');
    } else {
      console.log('shop.json not found. Initializing new database...');
      saveToFile();
    }
    await seedDatabase();
  } catch (err) {
    console.error('Failed to load shop.json database:', err);
  }
};

// Connect / Load Database immediately
console.log('Connected to pure-JS database at:', dbPath);
loadFromFile();

// Seed Database
async function seedDatabase() {
  let modified = false;

  // 1. Seed Default Users
  const adminExists = dbData.users.find(u => u.role === 'admin');
  if (!adminExists) {
    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    dbData.users.push({
      id: 1,
      username: 'admin',
      email: 'admin@store.com',
      password: adminPasswordHash,
      role: 'admin'
    });
    console.log('Seeded default admin (admin@store.com / admin123)');
    modified = true;
  }

  const userExists = dbData.users.find(u => u.role === 'user');
  if (!userExists) {
    const userPasswordHash = await bcrypt.hash('user123', 10);
    dbData.users.push({
      id: 2,
      username: 'john_doe',
      email: 'user@store.com',
      password: userPasswordHash,
      role: 'user'
    });
    console.log('Seeded default user (user@store.com / user123)');
    modified = true;
  }

  // 2. Seed Default Products
  if (dbData.products.length === 0) {
    const mockProducts = [
      {
        id: 1,
        name: 'Quantum Pulse Wireless Headphones',
        description: 'Experience pure audio bliss with active hybrid noise cancellation, 40-hour battery life, and space-age ergonomics.',
        price: 199.99,
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
        category: 'Electronics',
        stock: 45
      },
      {
        id: 2,
        name: 'Apex Carbon Mechanical Keyboard',
        description: 'A masterpiece of tactile responsiveness. Features hot-swappable linear red switches, full RGB glow, and a milled aluminum case.',
        price: 149.50,
        image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60',
        category: 'Electronics',
        stock: 25
      },
      {
        id: 3,
        name: 'Specter Dark GlassSmart Watch',
        description: 'Futuristic fitness and notifications tracking enclosed in titanium framework and scratchproof sapphire glass screen.',
        price: 299.00,
        image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
        category: 'Electronics',
        stock: 30
      },
      {
        id: 4,
        name: 'Titanium Shell Minimalist Wallet',
        description: 'Aerospace grade titanium pocket fortress. RFID blocking, premium matte finish, holds up to 12 cards and cash securely.',
        price: 59.99,
        image_url: 'https://images.unsplash.com/photo-1627124765135-56c33fc36eab?w=800&auto=format&fit=crop&q=60',
        category: 'Fashion',
        stock: 100
      },
      {
        id: 5,
        name: 'Nebula Silk Breathable Hoodie',
        description: 'Heavyweight loopback French terry cotton blended with silk threads for an unbelievably soft, premium cyberpunk drape.',
        price: 85.00,
        image_url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=60',
        category: 'Fashion',
        stock: 60
      },
      {
        id: 6,
        name: 'Lumina Minimalist Desk Lamp',
        description: 'Warm ambient LED lightbar designed to clamp to your monitor. Smart touch controls, adjustable color temperatures, zero glare.',
        price: 79.99,
        image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=60',
        category: 'Home & Living',
        stock: 40
      },
      {
        id: 7,
        name: 'Zenith Double-Walled Travel Tumbler',
        description: 'Matte black vacuum insulated travel mug. Keeps your single-origin espresso scalding for 12 hours or iced cold for 24.',
        price: 34.50,
        image_url: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=800&auto=format&fit=crop&q=60',
        category: 'Home & Living',
        stock: 120
      }
    ];
    dbData.products = mockProducts;
    console.log('Seeded initial products catalog.');
    modified = true;
  }

  if (modified) {
    saveToFile();
  }
}

// -------------------------------------------------------------
// EMULATE SQLITE PROMISE RUN METHOD
// -------------------------------------------------------------
export const dbRun = async (sql, params = []) => {
  const cleanSql = sql.trim().replace(/\s+/g, ' ');
  let changes = 0;
  let lastID = 0;

  // 1. Create Tables (Ignored since JSON maps lists)
  if (cleanSql.startsWith('CREATE TABLE')) {
    return { id: 0, changes: 0 };
  }

  // 2. Insert User
  if (cleanSql.startsWith('INSERT INTO users')) {
    const [username, email, password, role] = params;
    const nextId = dbData.users.reduce((max, u) => u.id > max ? u.id : max, 0) + 1;
    dbData.users.push({
      id: nextId,
      username,
      email,
      password,
      role: role || 'user'
    });
    lastID = nextId;
    changes = 1;
    saveToFile();
    return { id: lastID, changes };
  }

  // 3. Insert Product
  if (cleanSql.startsWith('INSERT INTO products')) {
    const [name, description, price, image_url, category, stock] = params;
    const nextId = dbData.products.reduce((max, p) => p.id > max ? p.id : max, 0) + 1;
    dbData.products.push({
      id: nextId,
      name,
      description,
      price: Number(price),
      image_url,
      category,
      stock: Number(stock)
    });
    lastID = nextId;
    changes = 1;
    saveToFile();
    return { id: lastID, changes };
  }

  // 4. Update Product
  if (cleanSql.startsWith('UPDATE products SET name')) {
    const [name, description, price, image_url, category, stock, id] = params;
    const prod = dbData.products.find(p => p.id === Number(id));
    if (prod) {
      prod.name = name;
      prod.description = description;
      prod.price = Number(price);
      prod.image_url = image_url;
      prod.category = category;
      prod.stock = Number(stock);
      changes = 1;
      saveToFile();
    }
    return { id: Number(id), changes };
  }

  // 5. Update Product Stock Only
  if (cleanSql.startsWith('UPDATE products SET stock = ? WHERE id = ?')) {
    const [stock, id] = params;
    const prod = dbData.products.find(p => p.id === Number(id));
    if (prod) {
      prod.stock = Number(stock);
      changes = 1;
      saveToFile();
    }
    return { id: Number(id), changes };
  }

  // 6. Delete Product
  if (cleanSql.startsWith('DELETE FROM products')) {
    const [id] = params;
    const initialLen = dbData.products.length;
    dbData.products = dbData.products.filter(p => p.id !== Number(id));
    changes = initialLen - dbData.products.length;
    saveToFile();
    return { id: Number(id), changes };
  }

  // 7. Insert Order
  if (cleanSql.startsWith('INSERT INTO orders')) {
    const [user_id, total_amount, status, shipping_address, created_at] = params;
    const nextId = dbData.orders.reduce((max, o) => o.id > max ? o.id : max, 0) + 1;
    dbData.orders.push({
      id: nextId,
      user_id: Number(user_id),
      total_amount: Number(total_amount),
      status: status || 'pending',
      shipping_address,
      created_at
    });
    lastID = nextId;
    changes = 1;
    saveToFile();
    return { id: lastID, changes };
  }

  // 8. Insert Order Item
  if (cleanSql.startsWith('INSERT INTO order_items')) {
    const [order_id, product_id, quantity, price] = params;
    const nextId = dbData.order_items.reduce((max, oi) => oi.id > max ? oi.id : max, 0) + 1;
    dbData.order_items.push({
      id: nextId,
      order_id: Number(order_id),
      product_id: Number(product_id),
      quantity: Number(quantity),
      price: Number(price)
    });
    lastID = nextId;
    changes = 1;
    saveToFile();
    return { id: lastID, changes };
  }

  // 9. Update Order Status
  if (cleanSql.startsWith('UPDATE orders SET status')) {
    const [status, id] = params;
    const ord = dbData.orders.find(o => o.id === Number(id));
    if (ord) {
      ord.status = status;
      changes = 1;
      saveToFile();
    }
    return { id: Number(id), changes };
  }

  throw new Error(`Unhandled SQL statement in dbRun: ${sql}`);
};

// -------------------------------------------------------------
// EMULATE SQLITE PROMISE GET METHOD (SINGLE ROW RESULT)
// -------------------------------------------------------------
export const dbGet = async (sql, params = []) => {
  const cleanSql = sql.trim().replace(/\s+/g, ' ');

  // 1. Check if admin exists in users
  if (cleanSql.includes("SELECT * FROM users WHERE role = 'admin'")) {
    return dbData.users.find(u => u.role === 'admin') || null;
  }

  // 2. Check if standard user exists in users
  if (cleanSql.includes("SELECT * FROM users WHERE role = 'user'")) {
    return dbData.users.find(u => u.role === 'user') || null;
  }

  // 3. Count products
  if (cleanSql.includes("SELECT COUNT(*) as count FROM products")) {
    return { count: dbData.products.length };
  }

  // 4. Register: Check existing user email or username
  if (cleanSql.includes("SELECT * FROM users WHERE email = ? OR username = ?")) {
    const [email, username] = params;
    return dbData.users.find(u => u.email === email || u.username === username) || null;
  }

  // 5. Login: Check user by email
  if (cleanSql.includes("SELECT * FROM users WHERE email = ?")) {
    const [email] = params;
    return dbData.users.find(u => u.email === email) || null;
  }

  // 6. Profile / Fetch Single User Details
  if (cleanSql.includes("SELECT id, username, email, role FROM users WHERE id = ?")) {
    const [id] = params;
    const u = dbData.users.find(x => x.id === Number(id));
    if (!u) return null;
    return { id: u.id, username: u.username, email: u.email, role: u.role };
  }

  // 7. Get Product by ID
  if (cleanSql.includes("SELECT * FROM products WHERE id = ?")) {
    const [id] = params;
    return dbData.products.find(p => p.id === Number(id)) || null;
  }

  // 8. Get Order Details (JOIN User info)
  if (cleanSql.includes("SELECT o.*, u.username, u.email FROM orders o JOIN users u")) {
    const [id] = params;
    const ord = dbData.orders.find(o => o.id === Number(id));
    if (!ord) return null;
    
    const usr = dbData.users.find(u => u.id === ord.user_id);
    return {
      ...ord,
      username: usr ? usr.username : 'Unknown User',
      email: usr ? usr.email : 'unknown@store.com'
    };
  }

  // 9. Simple select order by ID
  if (cleanSql.includes("SELECT * FROM orders WHERE id = ?")) {
    const [id] = params;
    return dbData.orders.find(o => o.id === Number(id)) || null;
  }

  throw new Error(`Unhandled SQL statement in dbGet: ${sql}`);
};

// -------------------------------------------------------------
// EMULATE SQLITE PROMISE ALL METHOD (ARRAY RESULT)
// -------------------------------------------------------------
export const dbAll = async (sql, params = []) => {
  const cleanSql = sql.trim().replace(/\s+/g, ' ');

  // 1. Get All Products
  if (cleanSql.includes("SELECT * FROM products")) {
    return [...dbData.products];
  }

  // 2. Get User's Own Orders
  if (cleanSql.includes("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")) {
    const [userId] = params;
    return dbData.orders
      .filter(o => o.user_id === Number(userId))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  // 3. Fetch Items inside Order (JOIN Products specs)
  if (cleanSql.includes("SELECT oi.*, p.name as product_name, p.image_url")) {
    const [orderId] = params;
    const items = dbData.order_items.filter(oi => oi.order_id === Number(orderId));
    return items.map(item => {
      const prod = dbData.products.find(p => p.id === item.product_id);
      return {
        ...item,
        product_name: prod ? prod.name : 'Unknown Product',
        image_url: prod ? prod.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
        category: prod ? prod.category : 'General'
      };
    });
  }

  // 4. Fetch All Orders (JOIN Customer Profile info) - Admin Only
  if (cleanSql.includes("SELECT o.*, u.username, u.email FROM orders o JOIN users u")) {
    const populated = dbData.orders.map(ord => {
      const usr = dbData.users.find(u => u.id === ord.user_id);
      return {
        ...ord,
        username: usr ? usr.username : 'Unknown User',
        email: usr ? usr.email : 'unknown@store.com'
      };
    });
    return populated.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  throw new Error(`Unhandled SQL statement in dbAll: ${sql}`);
};

// Default empty export to maintain connection logic
export default {
  dbRun,
  dbGet,
  dbAll
};
