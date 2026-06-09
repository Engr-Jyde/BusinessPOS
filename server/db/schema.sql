-- Settings (key-value store)
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id TEXT DEFAULT 'default',
  key TEXT NOT NULL,
  value TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(shop_id, key)
);

-- Users / Staff
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id TEXT DEFAULT 'default',
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('staff','admin')),
  passcode TEXT NOT NULL,
  avatar_color TEXT DEFAULT '#2C1A0E',
  is_active INTEGER DEFAULT 1,
  last_login DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Menu items
CREATE TABLE IF NOT EXISTS menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id TEXT DEFAULT 'default',
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  description TEXT,
  image TEXT,
  tags TEXT,
  is_available INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Inventory
CREATE TABLE IF NOT EXISTS inventory_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id TEXT DEFAULT 'default',
  name TEXT NOT NULL,
  unit TEXT NOT NULL,
  stock_qty REAL DEFAULT 0,
  min_threshold REAL DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Inventory log
CREATE TABLE IF NOT EXISTS inventory_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id TEXT DEFAULT 'default',
  inventory_item_id INTEGER REFERENCES inventory_items(id),
  item_name TEXT NOT NULL,
  change_qty REAL NOT NULL,
  new_total REAL NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('add','reduce','set')),
  note TEXT,
  updated_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id TEXT DEFAULT 'default',
  order_number INTEGER,
  order_type TEXT NOT NULL CHECK(order_type IN ('dine-in','takeout','delivery')),
  table_number TEXT,
  customer_name TEXT,
  customer_contact TEXT,
  special_instructions TEXT,
  discount_type TEXT CHECK(discount_type IN ('percentage','fixed')),
  discount_value REAL DEFAULT 0,
  subtotal REAL NOT NULL,
  vat_amount REAL DEFAULT 0,
  total REAL NOT NULL,
  payment_method TEXT NOT NULL CHECK(payment_method IN ('cash','gcash','maya')),
  amount_tendered REAL,
  change_amount REAL,
  status TEXT DEFAULT 'completed' CHECK(status IN ('completed','voided','held')),
  void_reason TEXT,
  served_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Order items
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id INTEGER,
  menu_item_name TEXT NOT NULL,
  menu_item_price REAL NOT NULL,
  quantity INTEGER NOT NULL,
  notes TEXT,
  subtotal REAL NOT NULL
);

-- Staff activity log
CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id TEXT DEFAULT 'default',
  user_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
