-- Run this in Supabase SQL Editor (supabase.com > your project > SQL Editor > New Query)
-- This creates all the tables needed for FlowPOS

-- Settings (key-value store)
CREATE TABLE IF NOT EXISTS settings (
  id SERIAL PRIMARY KEY,
  shop_id TEXT DEFAULT 'default',
  key TEXT NOT NULL,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(shop_id, key)
);

-- Users / Staff
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  shop_id TEXT DEFAULT 'default',
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('staff','admin')),
  passcode TEXT NOT NULL,
  avatar_color TEXT DEFAULT '#2C1A0E',
  is_active INTEGER DEFAULT 1,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Menu items
CREATE TABLE IF NOT EXISTS menu_items (
  id SERIAL PRIMARY KEY,
  shop_id TEXT DEFAULT 'default',
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  description TEXT,
  image TEXT,
  tags TEXT,
  is_available INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory
CREATE TABLE IF NOT EXISTS inventory_items (
  id SERIAL PRIMARY KEY,
  shop_id TEXT DEFAULT 'default',
  name TEXT NOT NULL,
  unit TEXT NOT NULL,
  stock_qty REAL DEFAULT 0,
  min_threshold REAL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory log
CREATE TABLE IF NOT EXISTS inventory_logs (
  id SERIAL PRIMARY KEY,
  shop_id TEXT DEFAULT 'default',
  inventory_item_id INTEGER REFERENCES inventory_items(id),
  item_name TEXT NOT NULL,
  change_qty REAL NOT NULL,
  new_total REAL NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('add','reduce','set')),
  note TEXT,
  updated_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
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
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order items
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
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
  id SERIAL PRIMARY KEY,
  shop_id TEXT DEFAULT 'default',
  user_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (but allow all for now)
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (for now - tighten later)
CREATE POLICY "Allow all" ON settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON menu_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON inventory_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON inventory_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON order_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON activity_logs FOR ALL USING (true) WITH CHECK (true);

-- SEED DATA
-- Default admin and staff
INSERT INTO users (name, role, passcode, avatar_color) VALUES
  ('Admin', 'admin', '9999', '#2C1A0E'),
  ('Staff', 'staff', '1234', '#D4A017');

-- Default settings
INSERT INTO settings (key, value) VALUES
  ('business_name', 'My Shop'),
  ('tagline', 'Good Food, Great Service'),
  ('address', 'Your Address Here'),
  ('contact_number', ''),
  ('business_initial', 'M'),
  ('logo_url', ''),
  ('favicon_url', ''),
  ('tin', ''),
  ('vat_registered', 'false'),
  ('receipt_footer', 'Thank you for your order!'),
  ('order_types', 'dine-in,takeout,delivery'),
  ('enable_table_numbers', 'true'),
  ('enable_delivery_fields', 'true'),
  ('enable_discount', 'true'),
  ('enable_order_hold', 'true'),
  ('enable_split_bill', 'false'),
  ('receipt_clear_timer', '60'),
  ('categories', 'Food,Drinks,Snacks,Others'),
  ('theme_primary', '#2C1A0E'),
  ('theme_accent', '#D4A017'),
  ('theme_background', '#FAFAF8'),
  ('theme_surface', '#FFFFFF'),
  ('theme_border', '#E8E0D5'),
  ('theme_text_primary', '#1A1109'),
  ('theme_text_secondary', '#8C7B6B'),
  ('theme_nav_bg', '#FFFFFF'),
  ('theme_sidebar_bg', '#F5F0EB'),
  ('theme_receipt_bg', '#FFF9F0'),
  ('theme_header_bg', '#2C1A0E'),
  ('theme_font_family', 'Inter'),
  ('theme_font_size', 'normal'),
  ('theme_border_radius', 'rounded'),
  ('theme_pos_layout', 'kiosk'),
  ('theme_card_style', 'image-top'),
  ('theme_header_style', 'solid'),
  ('theme_dark_mode', 'light'),
  ('theme_custom_css', ''),
  ('theme_preset_name', 'Classic Coffee');

-- Sample menu items
INSERT INTO menu_items (name, category, price) VALUES
  ('Sinangag Meal', 'Food', 85),
  ('Chicken Meal', 'Food', 90),
  ('Iced Coffee', 'Drinks', 65),
  ('Iced Chocolate', 'Drinks', 70),
  ('Cheese Sticks', 'Snacks', 45),
  ('Bottled Water', 'Others', 25);

-- Sample inventory
INSERT INTO inventory_items (name, unit, stock_qty, min_threshold) VALUES
  ('Rice', 'kg', 20, 5),
  ('Coffee Beans', 'kg', 3, 1),
  ('Milk', 'L', 10, 3),
  ('Cooking Oil', 'L', 5, 2),
  ('Cups - Cold', 'pcs', 200, 50),
  ('Cups - Hot', 'pcs', 100, 30),
  ('Straws', 'pcs', 300, 100);
