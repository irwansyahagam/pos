const db = require('../config/db');
const { toNumber } = require('../utils/helpers');

async function get(req, res) {
  try {
    const [rows] = await db.query('SELECT * FROM settings WHERE id = 1');
    res.json(rows[0] || {});
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function update(req, res) {
  try {
    const {
      store_name, store_address, store_phone, store_email,
      tax_percent, receipt_footer, currency,
    } = req.body;

    await db.query(
      `UPDATE settings SET
        store_name = ?, store_address = ?, store_phone = ?, store_email = ?,
        tax_percent = ?, receipt_footer = ?, currency = ?
       WHERE id = 1`,
      [
        store_name,
        store_address || null,
        store_phone || null,
        store_email || null,
        toNumber(tax_percent),
        receipt_footer || null,
        currency || 'Rp',
      ]
    );
    res.json({ message: 'Pengaturan berhasil disimpan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { get, update };
