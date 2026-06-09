const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { passcode } = req.body;
    if (!passcode) {
      return res.status(400).json({ message: 'Passcode is required' });
    }

    const db = getDb();
    const user = db.prepare(
      'SELECT id, name, role, avatar_color FROM users WHERE passcode = ? AND is_active = 1'
    ).get(passcode);

    if (!user) {
      return res.status(401).json({ message: 'Invalid passcode' });
    }

    // Update last login
    db.prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);

    // Log activity
    db.prepare(
      'INSERT INTO activity_logs (user_name, user_role, action, details) VALUES (?, ?, ?, ?)'
    ).run(user.name, user.role, 'login', `${user.name} logged in`);

    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  try {
    const { userName, userRole } = req.body;
    if (userName) {
      const db = getDb();
      db.prepare(
        'INSERT INTO activity_logs (user_name, user_role, action, details) VALUES (?, ?, ?, ?)'
      ).run(userName, userRole || 'staff', 'logout', `${userName} logged out`);
    }
    res.json({ message: 'Logged out' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/auth/me (placeholder - using passcode-based auth)
router.get('/me', (req, res) => {
  res.status(401).json({ message: 'Not authenticated' });
});

module.exports = router;
