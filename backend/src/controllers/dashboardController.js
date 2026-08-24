const db = require('../config/db');

async function summary(req, res) {
  try {
    const [[salesToday]] = await db.query(
      `SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS total
       FROM sales WHERE DATE(sale_date) = CURDATE()`
    );
    const [[salesMonth]] = await db.query(
      `SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS total
       FROM sales WHERE YEAR(sale_date) = YEAR(CURDATE()) AND MONTH(sale_date) = MONTH(CURDATE())`
    );
    const [[products]] = await db.query('SELECT COUNT(*) AS count FROM products WHERE is_active = 1');
    const [[lowStock]] = await db.query('SELECT COUNT(*) AS count FROM products WHERE stock <= min_stock');
    const [[customers]] = await db.query('SELECT COUNT(*) AS count FROM customers');

    const [topProducts] = await db.query(
      `SELECT si.product_name, SUM(si.qty) AS qty, SUM(si.subtotal) AS total
       FROM sale_items si
       JOIN sales s ON s.id = si.sale_id
       WHERE DATE(s.sale_date) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY si.product_id, si.product_name
       ORDER BY qty DESC
       LIMIT 5`
    );

    const [daily] = await db.query(
      `SELECT DATE(sale_date) AS date, COUNT(*) AS count, COALESCE(SUM(total), 0) AS total
       FROM sales
       WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY DATE(sale_date)
       ORDER BY date ASC`
    );

    res.json({
      salesToday,
      salesMonth,
      products,
      lowStock,
      customers,
      topProducts,
      daily,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { summary };
