const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');

// GET /api/dashboard/summary
router.get('/summary', (req, res) => {
  try {
    const db = getDb();
    const today = new Date().toISOString().slice(0, 10);

    const todaySales = db.prepare(`
      SELECT COUNT(*) as order_count, COALESCE(SUM(total), 0) as total_sales
      FROM orders WHERE shop_id = 'default' AND status = 'completed' AND DATE(created_at) = ?
    `).get(today);

    const totalOrders = db.prepare(`
      SELECT COUNT(*) as count FROM orders WHERE shop_id = 'default' AND status = 'completed'
    `).get();

    const totalRevenue = db.prepare(`
      SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE shop_id = 'default' AND status = 'completed'
    `).get();

    const lowStock = db.prepare(`
      SELECT COUNT(*) as count FROM inventory_items 
      WHERE shop_id = 'default' AND stock_qty <= min_threshold
    `).get();

    res.json({
      today_sales: todaySales.total_sales,
      today_orders: todaySales.order_count,
      total_orders: totalOrders.count,
      total_revenue: totalRevenue.total,
      low_stock_count: lowStock.count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/top-items
router.get('/top-items', (req, res) => {
  try {
    const db = getDb();
    const items = db.prepare(`
      SELECT oi.menu_item_name, SUM(oi.quantity) as total_qty, SUM(oi.subtotal) as total_revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE o.shop_id = 'default' AND o.status = 'completed'
      GROUP BY oi.menu_item_name
      ORDER BY total_qty DESC
      LIMIT 10
    `).all();
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/by-payment
router.get('/by-payment', (req, res) => {
  try {
    const db = getDb();
    const data = db.prepare(`
      SELECT payment_method, COUNT(*) as count, COALESCE(SUM(total), 0) as total
      FROM orders WHERE shop_id = 'default' AND status = 'completed'
      GROUP BY payment_method
    `).all();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/by-type
router.get('/by-type', (req, res) => {
  try {
    const db = getDb();
    const data = db.prepare(`
      SELECT order_type, COUNT(*) as count, COALESCE(SUM(total), 0) as total
      FROM orders WHERE shop_id = 'default' AND status = 'completed'
      GROUP BY order_type
    `).all();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/chart
router.get('/chart', (req, res) => {
  try {
    const db = getDb();
    const { days } = req.query;
    const numDays = parseInt(days) || 7;

    const data = db.prepare(`
      SELECT DATE(created_at) as date, COUNT(*) as orders, COALESCE(SUM(total), 0) as revenue
      FROM orders 
      WHERE shop_id = 'default' AND status = 'completed' 
        AND created_at >= datetime('now', '-${numDays} days')
      GROUP BY DATE(created_at)
      ORDER BY date
    `).all();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
