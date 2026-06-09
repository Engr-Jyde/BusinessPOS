const { getDb } = require('./database');

function seed() {
  const db = getDb();

  // Only seed if tables are empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount > 0) return;

  console.log('Seeding database...');

  // Default admin and staff
  const insertUser = db.prepare(
    'INSERT INTO users (name, role, passcode, avatar_color) VALUES (?, ?, ?, ?)'
  );
  insertUser.run('Admin', 'admin', '9999', '#2C1A0E');
  insertUser.run('Staff', 'staff', '1234', '#D4A017');

  // Default settings
  const insertSetting = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?)'
  );

  const settings = [
    ['business_name', 'My Shop'],
    ['tagline', 'Good Food, Great Service'],
    ['address', 'Your Address Here'],
    ['contact_number', ''],
    ['business_initial', 'M'],
    ['logo_url', ''],
    ['favicon_url', ''],
    ['tin', ''],
    ['vat_registered', 'false'],
    ['receipt_footer', 'Thank you for your order!'],
    ['order_types', 'dine-in,takeout,delivery'],
    ['enable_table_numbers', 'true'],
    ['enable_delivery_fields', 'true'],
    ['enable_discount', 'true'],
    ['enable_order_hold', 'true'],
    ['enable_split_bill', 'false'],
    ['receipt_clear_timer', '60'],
    ['categories', 'Food,Drinks,Snacks,Others'],
    ['theme_primary', '#2C1A0E'],
    ['theme_accent', '#D4A017'],
    ['theme_background', '#FAFAF8'],
    ['theme_surface', '#FFFFFF'],
    ['theme_border', '#E8E0D5'],
    ['theme_text_primary', '#1A1109'],
    ['theme_text_secondary', '#8C7B6B'],
    ['theme_nav_bg', '#FFFFFF'],
    ['theme_sidebar_bg', '#F5F0EB'],
    ['theme_receipt_bg', '#FFF9F0'],
    ['theme_header_bg', '#2C1A0E'],
    ['theme_font_family', 'Inter'],
    ['theme_font_size', 'normal'],
    ['theme_border_radius', 'rounded'],
    ['theme_pos_layout', 'kiosk'],
    ['theme_card_style', 'image-top'],
    ['theme_header_style', 'solid'],
    ['theme_dark_mode', 'light'],
    ['theme_custom_css', ''],
    ['theme_preset_name', 'Classic Coffee'],
  ];

  const insertMany = db.transaction(() => {
    for (const [key, value] of settings) {
      insertSetting.run(key, value);
    }
  });
  insertMany();

  // Sample menu items
  const insertMenu = db.prepare(
    'INSERT INTO menu_items (name, category, price) VALUES (?, ?, ?)'
  );
  insertMenu.run('Sinangag Meal', 'Food', 85);
  insertMenu.run('Chicken Meal', 'Food', 90);
  insertMenu.run('Iced Coffee', 'Drinks', 65);
  insertMenu.run('Iced Chocolate', 'Drinks', 70);
  insertMenu.run('Cheese Sticks', 'Snacks', 45);
  insertMenu.run('Bottled Water', 'Others', 25);

  // Sample inventory
  const insertInventory = db.prepare(
    'INSERT INTO inventory_items (name, unit, stock_qty, min_threshold) VALUES (?, ?, ?, ?)'
  );
  insertInventory.run('Rice', 'kg', 20, 5);
  insertInventory.run('Coffee Beans', 'kg', 3, 1);
  insertInventory.run('Milk', 'L', 10, 3);
  insertInventory.run('Cooking Oil', 'L', 5, 2);
  insertInventory.run('Cups - Cold', 'pcs', 200, 50);
  insertInventory.run('Cups - Hot', 'pcs', 100, 30);
  insertInventory.run('Straws', 'pcs', 300, 100);

  console.log('Database seeded successfully.');
}

module.exports = { seed };
