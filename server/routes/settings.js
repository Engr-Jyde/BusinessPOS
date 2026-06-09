const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');

// GET /api/settings
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare("SELECT key, value FROM settings WHERE shop_id = 'default'").all();
    const settings = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/settings
router.put('/', (req, res) => {
  try {
    const db = getDb();
    const settings = req.body;

    const upsert = db.prepare(`
      INSERT INTO settings (shop_id, key, value, updated_at) 
      VALUES ('default', ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(shop_id, key) DO UPDATE SET value = ?, updated_at = CURRENT_TIMESTAMP
    `);

    const updateMany = db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) {
        upsert.run(key, String(value), String(value));
      }
    });
    updateMany();

    res.json({ message: 'Settings updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/settings/reset
router.post('/reset', (req, res) => {
  try {
    const db = getDb();
    db.prepare("DELETE FROM settings WHERE shop_id = 'default'").run();
    // Re-seed settings
    const { seed } = require('../db/seed');
    seed();
    res.json({ message: 'Settings reset to defaults' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/settings/export
router.get('/export', (req, res) => {
  try {
    const db = getDb();
    const settings = db.prepare("SELECT key, value FROM settings WHERE shop_id = 'default'").all();
    const menuItems = db.prepare("SELECT * FROM menu_items WHERE shop_id = 'default'").all();
    const inventory = db.prepare("SELECT * FROM inventory_items WHERE shop_id = 'default'").all();

    res.json({ settings, menuItems, inventory });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/settings/import
router.post('/import', (req, res) => {
  try {
    const db = getDb();
    const { settings } = req.body;

    if (settings && Array.isArray(settings)) {
      const upsert = db.prepare(`
        INSERT INTO settings (shop_id, key, value, updated_at) 
        VALUES ('default', ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(shop_id, key) DO UPDATE SET value = ?, updated_at = CURRENT_TIMESTAMP
      `);
      const importMany = db.transaction(() => {
        for (const { key, value } of settings) {
          upsert.run(key, value, value);
        }
      });
      importMany();
    }

    res.json({ message: 'Settings imported' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
