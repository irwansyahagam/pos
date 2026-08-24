const db = require('../config/db');
const { toNumber } = require('../utils/helpers');

async function list(req, res) {
  try {
    const { q, category_id, low_stock } = req.query;
    let sql = `
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE 1=1
    `;
    const params = [];

    if (q) {
      sql += ' AND (p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (category_id) {
      sql += ' AND p.category_id = ?';
      params.push(category_id);
    }
    if (low_stock === '1') {
      sql += ' AND p.stock <= p.min_stock';
    }

    sql += ' ORDER BY p.name ASC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function getOne(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Produk tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function create(req, res) {
  try {
    const {
      category_id, sku, barcode, name, description,
      cost_price, sell_price, stock, min_stock, unit, is_active,
    } = req.body;

    if (!sku || !name || sell_price === undefined) {
      return res.status(400).json({ message: 'SKU, nama, dan harga jual wajib' });
    }

    const [result] = await db.query(
      `INSERT INTO products
       (category_id, sku, barcode, name, description, cost_price, sell_price, stock, min_stock, unit, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        category_id || null,
        sku,
        barcode || null,
        name,
        description || null,
        toNumber(cost_price),
        toNumber(sell_price),
        toNumber(stock),
        toNumber(min_stock, 5),
        unit || 'pcs',
        is_active === false ? 0 : 1,
      ]
    );
    res.status(201).json({ id: result.insertId, message: 'Produk berhasil ditambah' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'SKU atau barcode sudah dipakai' });
    }
    res.status(500).json({ message: err.message });
  }
}

async function update(req, res) {
  try {
    const {
      category_id, sku, barcode, name, description,
      cost_price, sell_price, stock, min_stock, unit, is_active,
    } = req.body;

    await db.query(
      `UPDATE products SET
        category_id = ?, sku = ?, barcode = ?, name = ?, description = ?,
        cost_price = ?, sell_price = ?, stock = ?, min_stock = ?, unit = ?, is_active = ?
       WHERE id = ?`,
      [
        category_id || null,
        sku,
        barcode || null,
        name,
        description || null,
        toNumber(cost_price),
        toNumber(sell_price),
        toNumber(stock),
        toNumber(min_stock, 5),
        unit || 'pcs',
        is_active === false ? 0 : 1,
        req.params.id,
      ]
    );
    res.json({ message: 'Produk berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function remove(req, res) {
  try {
    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Produk berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { list, getOne, create, update, remove };
