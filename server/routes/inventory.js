const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');

// GET /api/inventory
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const items = db.prepare(
      "SELECT * FROM inventory_items WHERE shop_id = 'default' ORDER BY name"
    ).all();
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/inventory
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { name, unit, stock_qty, min_threshold } = req.body;

    if (!name || !unit) {
      return res.status(400).json({ message: 'Name and unit are required' });
    }

    const result = db.prepare(`
      INSERT INTO inventory_items (shop_id, name, unit, stock_qty, min_threshold)
      VALUES ('default', ?, ?, ?, ?)
    `).run(name, unit, stock_qty || 0, min_threshold || 0);

    const item = db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/inventory/:id
router.put('/:id', (req, res) => {
  try {
    const db = getDb();
    const { name, unit, min_threshold } = req.body;
    const { id } = req.params;

    db.prepare(`
      UPDATE inventory_items SET name = ?, unit = ?, min_threshold = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND shop_id = 'default'
    `).run(name, unit, min_threshold || 0, id);

    const item = db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(id);
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/inventory/:id
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    db.prepare("DELETE FROM inventory_items WHERE id = ? AND shop_id = 'default'").run(req.params.id);
    res.json({ message: 'Inventory item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/inventory/:id/stock
router.post('/:id/stock', (req, res) => {
  try {
    const db = getDb();
    const { action, quantity, note, updated_by } = req.body;
    const { id } = req.params;

    const item = db.prepare("SELECT * FROM inventory_items WHERE id = ? AND shop_id = 'default'").get(id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    let newTotal;
    if (action === 'add') {
      newTotal = item.stock_qty + quantity;
    } else if (action === 'reduce') {
      newTotal = item.stock_qty - quantity;
    } else if (action === 'set') {
      newTotal = quantity;
    } else {
      return res.status(400).json({ message: 'Invalid action. Use add, reduce, or set.' });
    }

    if (newTotal < 0) newTotal = 0;

    db.prepare(`
      UPDATE inventory_items SET stock_qty = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(newTotal, id);

    db.prepare(`
      INSERT INTO inventory_logs (shop_id, inventory_item_id, item_name, change_qty, new_total, action, note, updated_by)
      VALUES ('default', ?, ?, ?, ?, ?, ?, ?)
    `).run(id, item.name, quantity, newTotal, action, note || '', updated_by || '');

    const updated = db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/inventory/logs
router.get('/logs', (req, res) => {
  try {
    const db = getDb();
    const logs = db.prepare(
      "SELECT * FROM inventory_logs WHERE shop_id = 'default' ORDER BY created_at DESC LIMIT 100"
    ).all();
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
