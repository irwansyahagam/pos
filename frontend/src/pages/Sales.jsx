import { useEffect, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';
import ReceiptPrint from '../components/ReceiptPrint';
import { formatMoney, paymentLabel, todayISO } from '../utils/format';

export default function Sales() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(todayISO());
  const [receipt, setReceipt] = useState(null);

  async function load() {
    const { data } = await api.get('/sales', { params: { from, to, q } });
    setRows(data);
  }

  useEffect(() => { load(); }, [from, to]);
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [q]);

  async function reprint(id) {
    const { data } = await api.get(`/sales/${id}`);
    setReceipt(data);
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Riwayat Penjualan</h1>
          <p>Lihat transaksi dan cetak ulang struk</p>
        </div>
      </div>

      <div className="toolbar panel">
        <input placeholder="Cari invoice / pelanggan..." value={q} onChange={(e) => setQ(e.target.value)} />
        <label>Dari<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>Sampai<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>

      <section className="panel">
        <table>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Tanggal</th>
              <th>Pelanggan</th>
              <th>Kasir</th>
              <th>Bayar</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.invoice_no}</td>
                <td>{row.sale_date}</td>
                <td>{row.customer_name || 'Umum'}</td>
                <td>{row.cashier_name}</td>
                <td>{paymentLabel(row.payment_method)}</td>
                <td>{formatMoney(row.total)}</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => reprint(row.id)}>Cetak Ulang</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Modal open={!!receipt} title="Cetak Ulang Struk" onClose={() => setReceipt(null)} wide>
        <ReceiptPrint sale={receipt} />
      </Modal>
    </div>
  );
}
