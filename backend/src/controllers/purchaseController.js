const db = require('../config/db');
const { invoiceNo, toNumber } = require('../utils/helpers');

async function list(req, res) {
  try {
    const { from, to } = req.query;
    let sql = `
      SELECT p.*, s.name AS supplier_name, u.name AS user_name
      FROM purchases p
      LEFT JOIN suppliers s ON s.id = p.supplier_id
      JOIN users u ON u.id = p.user_id
      WHERE 1=1
    `;
    const params = [];
    if (from) { sql += ' AND DATE(p.purchase_date) >= ?'; params.push(from); }
    if (to) { sql += ' AND DATE(p.purchase_date) <= ?'; params.push(to); }
    sql += ' ORDER BY p.purchase_date DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function getOne(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT p.*, s.name AS supplier_name, u.name AS user_name
       FROM purchases p
       LEFT JOIN suppliers s ON s.id = p.supplier_id
       JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Pembelian tidak ditemukan' });

    const [items] = await db.query(
      `SELECT pi.*, pr.name AS product_name, pr.sku
       FROM purchase_items pi
       JOIN products pr ON pr.id = pi.product_id
       WHERE pi.purchase_id = ?`,
      [req.params.id]
    );

    res.json({ ...rows[0], items });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function create(req, res) {
  const conn = await db.getConnection();
  try {
    const { supplier_id, note, items } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ message: 'Item pembelian wajib diisi' });
    }

    await conn.beginTransaction();
    const invoice = invoiceNo('PO');
    let subtotal = 0;
    const normalized = items.map((item) => {
      const qty = toNumber(item.qty);
      const cost = toNumber(item.cost_price);
      const line = qty * cost;
      subtotal += line;
      return { ...item, qty, cost_price: cost, subtotal: line };
    });

    const [result] = await conn.query(
      `INSERT INTO purchases (invoice_no, supplier_id, user_id, purchase_date, subtotal, note)
       VALUES (?, ?, ?, NOW(), ?, ?)`,
      [invoice, supplier_id || null, req.user.id, subtotal, note || null]
    );

    for (const item of normalized) {
      await conn.query(
        `INSERT INTO purchase_items (purchase_id, product_id, qty, cost_price, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [result.insertId, item.product_id, item.qty, item.cost_price, item.subtotal]
      );
      await conn.query(
        'UPDATE products SET stock = stock + ?, cost_price = ? WHERE id = ?',
        [item.qty, item.cost_price, item.product_id]
      );
    }

    await conn.commit();
    res.status(201).json({ id: result.insertId, invoice_no: invoice, message: 'Pembelian berhasil disimpan' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    conn.release();
  }
}

module.exports = { list, getOne, create };
