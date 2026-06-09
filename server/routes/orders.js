const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');

// GET /api/orders
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { status, date, limit } = req.query;
    
    let query = "SELECT * FROM orders WHERE shop_id = 'default'";
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (date) {
      query += ' AND DATE(created_at) = ?';
      params.push(date);
    }

    query += ' ORDER BY created_at DESC';

    if (limit) {
      query += ' LIMIT ?';
      params.push(parseInt(limit));
    }

    const orders = db.prepare(query).all(...params);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/orders
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const {
      order_type, table_number, customer_name, customer_contact,
      special_instructions, discount_type, discount_value,
      subtotal, vat_amount, total, payment_method,
      amount_tendered, change_amount, served_by, items, status
    } = req.body;

    // Get next order number for today
    const today = new Date().toISOString().slice(0, 10);
    const lastOrder = db.prepare(
      "SELECT MAX(order_number) as max_num FROM orders WHERE shop_id = 'default' AND DATE(created_at) = ?"
    ).get(today);
    const orderNumber = (lastOrder.max_num || 0) + 1;

    const result = db.prepare(`
      INSERT INTO orders (shop_id, order_number, order_type, table_number, customer_name,
        customer_contact, special_instructions, discount_type, discount_value,
        subtotal, vat_amount, total, payment_method, amount_tendered, change_amount, status, served_by)
      VALUES ('default', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderNumber, order_type, table_number || null, customer_name || null,
      customer_contact || null, special_instructions || null,
      discount_type || null, discount_value || 0,
      subtotal, vat_amount || 0, total, payment_method,
      amount_tendered || null, change_amount || null,
      status || 'completed', served_by || null
    );

    const orderId = result.lastInsertRowid;

    // Insert order items
    if (items && items.length > 0) {
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, menu_item_id, menu_item_name, menu_item_price, quantity, notes, subtotal)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const insertItems = db.transaction(() => {
        for (const item of items) {
          insertItem.run(
            orderId, item.menu_item_id || null, item.menu_item_name,
            item.menu_item_price, item.quantity, item.notes || null,
            item.menu_item_price * item.quantity
          );
        }
      });
      insertItems();
    }

    // Log activity
    if (served_by) {
      db.prepare(
        'INSERT INTO activity_logs (user_name, user_role, action, details) VALUES (?, ?, ?, ?)'
      ).run(served_by, 'staff', 'create_order', `Order #${orderNumber} created - ₱${total}`);
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);
    res.status(201).json({ ...order, items: orderItems });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/orders/:id
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const order = db.prepare("SELECT * FROM orders WHERE id = ? AND shop_id = 'default'").get(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    res.json({ ...order, items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/orders/:id/void
router.put('/:id/void', (req, res) => {
  try {
    const db = getDb();
    const { void_reason, voided_by } = req.body;

    db.prepare(`
      UPDATE orders SET status = 'voided', void_reason = ? WHERE id = ? AND shop_id = 'default'
    `).run(void_reason || 'No reason provided', req.params.id);

    if (voided_by) {
      db.prepare(
        'INSERT INTO activity_logs (user_name, user_role, action, details) VALUES (?, ?, ?, ?)'
      ).run(voided_by, 'admin', 'void_order', `Order #${req.params.id} voided: ${void_reason}`);
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/orders/:id/status
router.put('/:id/status', (req, res) => {
  try {
    const db = getDb();
    const { status } = req.body;

    db.prepare(`
      UPDATE orders SET status = ? WHERE id = ? AND shop_id = 'default'
    `).run(status, req.params.id);

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
