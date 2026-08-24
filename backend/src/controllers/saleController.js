const db = require('../config/db');
const { invoiceNo, toNumber } = require('../utils/helpers');

async function list(req, res) {
  try {
    const { from, to, q } = req.query;
    let sql = `
      SELECT s.*, c.name AS customer_name, u.name AS cashier_name
      FROM sales s
      LEFT JOIN customers c ON c.id = s.customer_id
      JOIN users u ON u.id = s.user_id
      WHERE 1=1
    `;
    const params = [];
    if (from) { sql += ' AND DATE(s.sale_date) >= ?'; params.push(from); }
    if (to) { sql += ' AND DATE(s.sale_date) <= ?'; params.push(to); }
    if (q) {
      sql += ' AND (s.invoice_no LIKE ? OR c.name LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like);
    }
    sql += ' ORDER BY s.sale_date DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function getOne(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT s.*, c.name AS customer_name, c.phone AS customer_phone, u.name AS cashier_name
       FROM sales s
       LEFT JOIN customers c ON c.id = s.customer_id
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Transaksi tidak ditemukan' });

    const [items] = await db.query(
      'SELECT * FROM sale_items WHERE sale_id = ? ORDER BY id ASC',
      [req.params.id]
    );

    const [settings] = await db.query('SELECT * FROM settings WHERE id = 1');

    res.json({ ...rows[0], items, settings: settings[0] || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function create(req, res) {
  const conn = await db.getConnection();
  try {
    const {
      customer_id, items, discount = 0, tax = 0,
      paid = 0, payment_method = 'cash', note,
    } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: 'Keranjang kosong' });
    }

    await conn.beginTransaction();

    let subtotal = 0;
    const normalized = [];

    for (const item of items) {
      const [products] = await conn.query(
        'SELECT * FROM products WHERE id = ? AND is_active = 1 FOR UPDATE',
        [item.product_id]
      );
      const product = products[0];
      if (!product) throw new Error(`Produk ID ${item.product_id} tidak ditemukan`);

      const qty = toNumber(item.qty);
      if (qty <= 0) throw new Error('Qty harus lebih dari 0');
      if (product.stock < qty) {
        throw new Error(`Stok ${product.name} tidak cukup (tersedia: ${product.stock})`);
      }

      const price = toNumber(item.price, product.sell_price);
      const itemDiscount = toNumber(item.discount);
      const line = qty * price - itemDiscount;
      subtotal += line;

      normalized.push({
        product_id: product.id,
        product_name: product.name,
        qty,
        price,
        discount: itemDiscount,
        subtotal: line,
      });
    }

    const discountTotal = toNumber(discount);
    const taxTotal = toNumber(tax);
    const total = Math.max(0, subtotal - discountTotal + taxTotal);
    const paidAmount = toNumber(paid, total);
    const changeAmount = Math.max(0, paidAmount - total);

    if (paidAmount < total) {
      throw new Error('Pembayaran kurang dari total belanja');
    }

    const invoice = invoiceNo('INV');
    const [result] = await conn.query(
      `INSERT INTO sales
       (invoice_no, customer_id, user_id, sale_date, subtotal, discount, tax, total, paid, change_amount, payment_method, note,nama)
       VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoice,
        customer_id || null,
        req.user.id,
        subtotal,
        discountTotal,
        taxTotal,
        total,
        paidAmount,
        changeAmount,
        payment_method,
        note || null,
        req.body.nama, 
      ]
    );

    for (const item of normalized) {
      await conn.query(
        `INSERT INTO sale_items (sale_id, product_id, product_name, qty, price, discount, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [result.insertId, item.product_id, item.product_name, item.qty, item.price, item.discount, item.subtotal]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.qty, item.product_id]);
    }

    await conn.commit();

    const [saleRows] = await db.query(
      `SELECT s.*, c.name AS customer_name, u.name AS cashier_name
       FROM sales s
       LEFT JOIN customers c ON c.id = s.customer_id
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ?`,
      [result.insertId]
    );
    const [saleItems] = await db.query('SELECT * FROM sale_items WHERE sale_id = ?', [result.insertId]);
    const [settings] = await db.query('SELECT * FROM settings WHERE id = 1');

    res.status(201).json({
      ...saleRows[0],
      items: saleItems,
      settings: settings[0] || null,
      message: 'Transaksi berhasil',
    });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ message: err.message });
  } finally {
    conn.release();
  }
}

module.exports = { list, getOne, create };
