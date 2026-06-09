const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');

// GET /api/staff
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const staff = db.prepare(
      "SELECT id, name, role, avatar_color, is_active, last_login, created_at FROM users WHERE shop_id = 'default' ORDER BY name"
    ).all();
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/staff
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { name, role, passcode, avatar_color } = req.body;

    if (!name || !role || !passcode) {
      return res.status(400).json({ message: 'Name, role, and passcode are required' });
    }

    // Check for duplicate passcode
    const existing = db.prepare("SELECT id FROM users WHERE passcode = ? AND shop_id = 'default'").get(passcode);
    if (existing) {
      return res.status(400).json({ message: 'Passcode already in use' });
    }

    const result = db.prepare(`
      INSERT INTO users (shop_id, name, role, passcode, avatar_color)
      VALUES ('default', ?, ?, ?, ?)
    `).run(name, role, passcode, avatar_color || '#2C1A0E');

    const user = db.prepare('SELECT id, name, role, avatar_color, is_active, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/staff/:id
router.put('/:id', (req, res) => {
  try {
    const db = getDb();
    const { name, role, passcode, avatar_color, is_active } = req.body;
    const { id } = req.params;

    // Check for duplicate passcode (exclude current user)
    if (passcode) {
      const existing = db.prepare("SELECT id FROM users WHERE passcode = ? AND id != ? AND shop_id = 'default'").get(passcode, id);
      if (existing) {
        return res.status(400).json({ message: 'Passcode already in use' });
      }
    }

    let query = 'UPDATE users SET name = ?, role = ?, avatar_color = ?, is_active = ?';
    const params = [name, role, avatar_color || '#2C1A0E', is_active !== undefined ? is_active : 1];

    if (passcode) {
      query += ', passcode = ?';
      params.push(passcode);
    }

    query += " WHERE id = ? AND shop_id = 'default'";
    params.push(id);

    db.prepare(query).run(...params);

    const user = db.prepare('SELECT id, name, role, avatar_color, is_active, last_login, created_at FROM users WHERE id = ?').get(id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/staff/:id
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    db.prepare("DELETE FROM users WHERE id = ? AND shop_id = 'default'").run(req.params.id);
    res.json({ message: 'Staff member deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/staff/activity
router.get('/activity', (req, res) => {
  try {
    const db = getDb();
    const { limit } = req.query;
    const logs = db.prepare(
      `SELECT * FROM activity_logs WHERE shop_id = 'default' ORDER BY created_at DESC LIMIT ?`
    ).all(parseInt(limit) || 50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
