import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { formatMoney } from '../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="page"><p>Memuat dashboard...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Ringkasan penjualan dan stok hari ini</p>
        </div>
        <Link to="/pos" className="btn btn-primary">Buka Kasir</Link>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span>Penjualan Hari Ini</span>
          <strong>{formatMoney(data.salesToday.total)}</strong>
          <small>{data.salesToday.count} transaksi</small>
        </div>
        <div className="stat-card">
          <span>Penjualan Bulan Ini</span>
          <strong>{formatMoney(data.salesMonth.total)}</strong>
          <small>{data.salesMonth.count} transaksi</small>
        </div>
        <div className="stat-card">
          <span>Produk Aktif</span>
          <strong>{data.products.count}</strong>
          <small>total item</small>
        </div>
        <div className="stat-card warn">
          <span>Stok Menipis</span>
          <strong>{data.lowStock.count}</strong>
          <small>perlu restock</small>
        </div>
      </div>

      <div className="grid-2">
        <section className="panel">
          <h2>7 Hari Terakhir</h2>
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Transaksi</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {data.daily.map((row) => (
                <tr key={row.date}>
                  <td>{row.date}</td>
                  <td>{row.count}</td>
                  <td>{formatMoney(row.total)}</td>
                </tr>
              ))}
              {!data.daily.length && (
                <tr><td colSpan="3">Belum ada data</td></tr>
              )}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>Produk Terlaris (30 hari)</h2>
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Qty</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {data.topProducts.map((row) => (
                <tr key={row.product_name}>
                  <td>{row.product_name}</td>
                  <td>{row.qty}</td>
                  <td>{formatMoney(row.total)}</td>
                </tr>
              ))}
              {!data.topProducts.length && (
                <tr><td colSpan="3">Belum ada data</td></tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
