import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatMoney, monthStartISO, paymentLabel, todayISO } from '../utils/format';

export default function Reports() {
  const [tab, setTab] = useState('sales');
  const [from, setFrom] = useState(monthStartISO());
  const [to, setTo] = useState(todayISO());
  const [sales, setSales] = useState(null);
  const [products, setProducts] = useState(null);
  const [stock, setStock] = useState(null);

  async function load() {
    if (tab === 'sales') {
      const { data } = await api.get('/reports/sales', { params: { from, to } });
      setSales(data);
    } else if (tab === 'products') {
      const { data } = await api.get('/reports/products', { params: { from, to } });
      setProducts(data);
    } else {
      const { data } = await api.get('/reports/stock');
      setStock(data);
    }
  }

  useEffect(() => { load(); }, [tab, from, to]);

  function printReport() {
    window.print();
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Laporan</h1>
          <p>Laporan penjualan, produk, dan stok siap cetak</p>
        </div>
        <button className="btn btn-primary no-print" onClick={printReport}>Cetak Laporan</button>
      </div>

      <div className="toolbar panel no-print">
        <div className="tabs">
          <button className={tab === 'sales' ? 'active' : ''} onClick={() => setTab('sales')}>Penjualan</button>
          <button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>Produk Terjual</button>
          <button className={tab === 'stock' ? 'active' : ''} onClick={() => setTab('stock')}>Stok</button>
        </div>
        {tab !== 'stock' && (
          <>
            <label>Dari<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
            <label>Sampai<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          </>
        )}
      </div>

      <section className="panel print-doc" id="report-print">
        {tab === 'sales' && sales && (
          <>
            <h2>Laporan Penjualan</h2>
            <p>{sales.settings?.store_name} · {from} s/d {to}</p>
            <div className="stat-grid compact">
              <div className="stat-card">
                <span>Transaksi</span>
                <strong>{sales.summary.transactions}</strong>
              </div>
              <div className="stat-card">
                <span>Omzet</span>
                <strong>{formatMoney(sales.summary.revenue, sales.settings?.currency)}</strong>
              </div>
              <div className="stat-card">
                <span>Diskon</span>
                <strong>{formatMoney(sales.summary.discount, sales.settings?.currency)}</strong>
              </div>
              <div className="stat-card">
                <span>Pajak</span>
                <strong>{formatMoney(sales.summary.tax, sales.settings?.currency)}</strong>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Tanggal</th>
                  <th>Pelanggan</th>
                  <th>Kasir</th>
                  <th>Bayar</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.rows.map((row) => (
                  <tr key={row.invoice_no}>
                    <td>{row.invoice_no}</td>
                    <td>{row.sale_date}</td>
                    <td>{row.customer_name || 'Umum'}</td>
                    <td>{row.cashier_name}</td>
                    <td>{paymentLabel(row.payment_method)}</td>
                    <td>{formatMoney(row.total, sales.settings?.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {tab === 'products' && products && (
          <>
            <h2>Laporan Produk Terjual</h2>
            <p>{products.settings?.store_name} · {from} s/d {to}</p>
            <table>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Qty</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {products.rows.map((row) => (
                  <tr key={row.product_name}>
                    <td>{row.product_name}</td>
                    <td>{row.qty}</td>
                    <td>{formatMoney(row.total, products.settings?.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {tab === 'stock' && stock && (
          <>
            <h2>Laporan Stok</h2>
            <p>{stock.settings?.store_name}</p>
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Produk</th>
                  <th>Kategori</th>
                  <th>Stok</th>
                  <th>Min</th>
                  <th>Nilai Modal</th>
                </tr>
              </thead>
              <tbody>
                {stock.rows.map((row) => (
                  <tr key={row.sku} className={row.stock <= row.min_stock ? 'row-warn' : ''}>
                    <td>{row.sku}</td>
                    <td>{row.name}</td>
                    <td>{row.category_name || '-'}</td>
                    <td>{row.stock}</td>
                    <td>{row.min_stock}</td>
                    <td>{formatMoney(row.stock_value, stock.settings?.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </div>
  );
}
