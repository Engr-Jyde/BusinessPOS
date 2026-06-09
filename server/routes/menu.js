const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../db/database');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `menu-${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/menu
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const items = db.prepare(
      "SELECT * FROM menu_items WHERE shop_id = 'default' ORDER BY sort_order, category, name"
    ).all();
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/menu
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { name, category, price, description, tags, is_available } = req.body;

    if (!name || !category || price == null) {
      return res.status(400).json({ message: 'Name, category, and price are required' });
    }

    const result = db.prepare(`
      INSERT INTO menu_items (shop_id, name, category, price, description, tags, is_available)
      VALUES ('default', ?, ?, ?, ?, ?, ?)
    `).run(name, category, price, description || '', tags || '', is_available !== undefined ? is_available : 1);

    const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/menu/:id
router.put('/:id', (req, res) => {
  try {
    const db = getDb();
    const { name, category, price, description, tags, is_available } = req.body;
    const { id } = req.params;

    db.prepare(`
      UPDATE menu_items SET name = ?, category = ?, price = ?, description = ?, tags = ?, is_available = ?
      WHERE id = ? AND shop_id = 'default'
    `).run(name, category, price, description || '', tags || '', is_available !== undefined ? is_available : 1, id);

    const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id);
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/menu/:id
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    db.prepare("DELETE FROM menu_items WHERE id = ? AND shop_id = 'default'").run(req.params.id);
    res.json({ message: 'Menu item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/menu/:id/image
router.post('/:id/image', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image provided' });
    }

    const db = getDb();
    const imageUrl = `/uploads/${req.file.filename}`;
    db.prepare("UPDATE menu_items SET image = ? WHERE id = ? AND shop_id = 'default'").run(imageUrl, req.params.id);

    const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/menu/reorder
router.put('/reorder', (req, res) => {
  try {
    const db = getDb();
    const { items } = req.body;

    const update = db.prepare('UPDATE menu_items SET sort_order = ? WHERE id = ?');
    const reorder = db.transaction(() => {
      for (const { id, sort_order } of items) {
        update.run(sort_order, id);
      }
    });
    reorder();

    res.json({ message: 'Menu reordered' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
