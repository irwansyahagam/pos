require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function initDb() {
  const host = process.env.DB_HOST || 'localhost';
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const dbName = process.env.DB_NAME || 'posreact';

  const connection = await mysql.createConnection({ host, port, user, password, multipleStatements: true });

  const schema = fs.readFileSync(path.join(__dirname, '../../sql/schema.sql'), 'utf8');
  await connection.query(schema);

  const hash = await bcrypt.hash('admin123', 10);
  const kasirHash = await bcrypt.hash('kasir123', 10);

  await connection.query(
    `INSERT INTO users (name, username, password, role) VALUES
      ('Administrator', 'admin', ?, 'admin'),
      ('Kasir Utama', 'kasir', ?, 'kasir')`,
    [hash, kasirHash]
  );

  await connection.query(
    `INSERT INTO settings (id, store_name, store_address, store_phone, store_email, tax_percent, receipt_footer, currency)
     VALUES (1, 'POS React Store', 'Jl. Merdeka No. 10, Jakarta', '081234567890', 'info@posreact.local', 11, 'Terima kasih sudah berbelanja!', 'Rp')`
  );

  await connection.query(
    `INSERT INTO categories (name, description) VALUES
      ('Minuman', 'Produk minuman'),
      ('Makanan', 'Produk makanan'),
      ('Snack', 'Camilan'),
      ('ATK', 'Alat tulis kantor')`
  );

  await connection.query(
    `INSERT INTO products (category_id, sku, barcode, name, cost_price, sell_price, stock, min_stock, unit) VALUES
      (1, 'PRD-001', '8991002100011', 'Air Mineral 600ml', 2000, 3500, 100, 10, 'botol'),
      (1, 'PRD-002', '8991002100028', 'Teh Botol 350ml', 3000, 5000, 80, 10, 'botol'),
      (1, 'PRD-003', '8991002100035', 'Kopi Susu 200ml', 4500, 7000, 60, 10, 'kaleng'),
      (2, 'PRD-004', '8991002100042', 'Nasi Goreng Box', 12000, 18000, 40, 5, 'pcs'),
      (2, 'PRD-005', '8991002100059', 'Mie Ayam', 10000, 15000, 35, 5, 'pcs'),
      (3, 'PRD-006', '8991002100066', 'Keripik Kentang', 6000, 10000, 70, 10, 'pcs'),
      (3, 'PRD-007', '8991002100073', 'Coklat Bar', 5000, 8500, 90, 10, 'pcs'),
      (4, 'PRD-008', '8991002100080', 'Buku Tulis 38 Lbr', 3000, 5500, 120, 15, 'pcs'),
      (4, 'PRD-009', '8991002100097', 'Pulpen Biru', 1500, 3000, 200, 20, 'pcs'),
      (4, 'PRD-010', '8991002100103', 'Pensil 2B', 1000, 2500, 150, 20, 'pcs')`
  );

  await connection.query(
    `INSERT INTO customers (code, name, phone, email, address) VALUES
      ('CUST-001', 'Umum', '-', '-', '-'),
      ('CUST-002', 'Budi Santoso', '081111111111', 'budi@mail.com', 'Jakarta'),
      ('CUST-003', 'Siti Aminah', '082222222222', 'siti@mail.com', 'Bandung')`
  );

  await connection.query(
    `INSERT INTO suppliers (code, name, phone, email, address) VALUES
      ('SUP-001', 'CV Sumber Makmur', '081333333333', 'sumber@mail.com', 'Jakarta'),
      ('SUP-002', 'PT Indo Distribusi', '081444444444', 'indo@mail.com', 'Surabaya')`
  );

  await connection.end();
  console.log(`Database "${dbName}" siap.`);
  console.log('Login admin: admin / admin123');
  console.log('Login kasir: kasir / kasir123');
}

initDb().catch((err) => {
  console.error('Gagal inisialisasi database:', err.message);
  process.exit(1);
});
