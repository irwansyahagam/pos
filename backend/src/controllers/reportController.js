const db = require('../config/db');

async function salesReport(req, res) {
  try {
    const { from, to } = req.query;
    const params = [];
    let where = 'WHERE 1=1';
    if (from) { where += ' AND DATE(s.sale_date) >= ?'; params.push(from); }
    if (to) { where += ' AND DATE(s.sale_date) <= ?'; params.push(to); }

    const [rows] = await db.query(
      `SELECT s.invoice_no, s.sale_date, s.subtotal, s.discount, s.tax, s.total,
              s.payment_method, c.name AS customer_name, u.name AS cashier_name
       FROM sales s
       LEFT JOIN customers c ON c.id = s.customer_id
       JOIN users u ON u.id = s.user_id
       ${where}
       ORDER BY s.sale_date DESC`,
      params
    );

    const [[summary]] = await db.query(
      `SELECT COUNT(*) AS transactions, COALESCE(SUM(total), 0) AS revenue,
              COALESCE(SUM(discount), 0) AS discount, COALESCE(SUM(tax), 0) AS tax
       FROM sales s ${where}`,
      params
    );

    const [settings] = await db.query('SELECT * FROM settings WHERE id = 1');
    res.json({ rows, summary, settings: settings[0] || null, from, to });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function productSalesReport(req, res) {
  try {
    const { from, to } = req.query;
    const params = [];
    let where = 'WHERE 1=1';
    if (from) { where += ' AND DATE(s.sale_date) >= ?'; params.push(from); }
    if (to) { where += ' AND DATE(s.sale_date) <= ?'; params.push(to); }

    const [rows] = await db.query(
      `SELECT si.product_name, SUM(si.qty) AS qty, SUM(si.subtotal) AS total
       FROM sale_items si
       JOIN sales s ON s.id = si.sale_id
       ${where}
       GROUP BY si.product_id, si.product_name
       ORDER BY total DESC`,
      params
    );

    const [settings] = await db.query('SELECT * FROM settings WHERE id = 1');
    res.json({ rows, settings: settings[0] || null, from, to });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function stockReport(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT p.sku, p.name, p.stock, p.min_stock, p.cost_price, p.sell_price,
              c.name AS category_name,
              (p.stock * p.cost_price) AS stock_value
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = 1
       ORDER BY p.stock ASC`
    );
    const [settings] = await db.query('SELECT * FROM settings WHERE id = 1');
    res.json({ rows, settings: settings[0] || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { salesReport, productSalesReport, stockReport };
