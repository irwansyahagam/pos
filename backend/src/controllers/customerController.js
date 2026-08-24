const db = require('../config/db');

async function list(req, res) {
  try {
    const { q } = req.query;
    let sql = 'SELECT * FROM customers WHERE 1=1';
    const params = [];
    if (q) {
      sql += ' AND (name LIKE ? OR code LIKE ? OR phone LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    sql += ' ORDER BY name ASC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function create(req, res) {
  try {
    const { code, name, phone, email, address } = req.body;
    if (!code || !name) return res.status(400).json({ message: 'Kode dan nama wajib' });
    const [result] = await db.query(
      'INSERT INTO customers (code, name, phone, email, address) VALUES (?, ?, ?, ?, ?)',
      [code, name, phone || null, email || null, address || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Pelanggan berhasil ditambah' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Kode pelanggan sudah ada' });
    res.status(500).json({ message: err.message });
  }
}

async function update(req, res) {
  try {
    const { code, name, phone, email, address } = req.body;
    await db.query(
      'UPDATE customers SET code = ?, name = ?, phone = ?, email = ?, address = ? WHERE id = ?',
      [code, name, phone || null, email || null, address || null, req.params.id]
    );
    res.json({ message: 'Pelanggan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function remove(req, res) {
  try {
    await db.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Pelanggan berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { list, create, update, remove };
