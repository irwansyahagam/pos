const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function list(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT id, name, username, role, is_active, created_at FROM users ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function create(req, res) {
  try {
    const { name, username, password, role = 'kasir' } = req.body;
    if (!name || !username || !password) {
      return res.status(400).json({ message: 'Data user belum lengkap' });
    }
    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (name, username, password, role) VALUES (?, ?, ?, ?)',
      [name, username, hash, role]
    );
    res.status(201).json({ id: result.insertId, message: 'User berhasil dibuat' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Username sudah dipakai' });
    }
    res.status(500).json({ message: err.message });
  }
}

async function update(req, res) {
  try {
    const { name, username, password, role, is_active } = req.body;
    const fields = [];
    const values = [];

    if (name !== undefined) { fields.push('name = ?'); values.push(name); }
    if (username !== undefined) { fields.push('username = ?'); values.push(username); }
    if (role !== undefined) { fields.push('role = ?'); values.push(role); }
    if (is_active !== undefined) { fields.push('is_active = ?'); values.push(is_active ? 1 : 0); }
    if (password) {
      fields.push('password = ?');
      values.push(await bcrypt.hash(password, 10));
    }

    if (!fields.length) return res.status(400).json({ message: 'Tidak ada data diubah' });

    values.push(req.params.id);
    await db.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    res.json({ message: 'User berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function remove(req, res) {
  try {
    if (Number(req.params.id) === Number(req.user.id)) {
      return res.status(400).json({ message: 'Tidak bisa menghapus akun sendiri' });
    }
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { list, create, update, remove };
