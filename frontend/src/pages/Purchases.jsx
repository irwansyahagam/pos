import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';
import { formatMoney, todayISO } from '../utils/format';

export default function Purchases() {
  const [rows, setRows] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [supplierId, setSupplierId] = useState('');
  const [note, setNote] = useState('');
  const [items, setItems] = useState([{ product_id: '', qty: 1, cost_price: 0 }]);
  const [error, setError] = useState('');
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(todayISO());

  async function load() {
    const [p, s, pr] = await Promise.all([
      api.get('/purchases', { params: { from, to } }),
      api.get('/suppliers'),
      api.get('/products'),
    ]);
    setRows(p.data);
    setSuppliers(s.data);
    setProducts(pr.data);
  }

  useEffect(() => { load(); }, [from, to]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.cost_price || 0), 0),
    [items]
  );

  function openCreate() {
    setSupplierId('');
    setNote('');
    setItems([{ product_id: '', qty: 1, cost_price: 0 }]);
    setError('');
    setOpen(true);
  }

  function updateItem(index, field, value) {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const next = { ...item, [field]: value };
        if (field === 'product_id') {
          const product = products.find((p) => String(p.id) === String(value));
          if (product) next.cost_price = Number(product.cost_price);
        }
        return next;
      })
    );
  }

  async function save(e) {
    e.preventDefault();
    try {
      await api.post('/purchases', {
        supplier_id: supplierId || null,
        note,
        items: items.filter((i) => i.product_id),
      });
      setOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan pembelian');
    }
  }

  async function showDetail(id) {
    const { data } = await api.get(`/purchases/${id}`);
    setDetail(data);
  }

  function printPurchase() {
    window.print();
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Pembelian</h1>
          <p>Restock barang dari supplier</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>Pembelian Baru</button>
      </div>

      <div className="toolbar panel">
        <label>Dari<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>Sampai<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>

      <section className="panel">
        <table>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Tanggal</th>
              <th>Supplier</th>
              <th>Total</th>
              <th>User</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.invoice_no}</td>
                <td>{row.purchase_date}</td>
                <td>{row.supplier_name || '-'}</td>
                <td>{formatMoney(row.subtotal)}</td>
                <td>{row.user_name}</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => showDetail(row.id)}>Detail/Cetak</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Modal open={open} title="Pembelian Baru" onClose={() => setOpen(false)} wide>
        <form className="form-grid" onSubmit={save}>
          <label>Supplier
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">-</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label>Catatan<input value={note} onChange={(e) => setNote(e.target.value)} /></label>

          <div className="full">
            {items.map((item, index) => (
              <div className="inline-row" key={index}>
                <select required value={item.product_id} onChange={(e) => updateItem(index, 'product_id', e.target.value)}>
                  <option value="">Pilih produk</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input type="number" min="1" value={item.qty} onChange={(e) => updateItem(index, 'qty', e.target.value)} />
                <input type="number" min="0" value={item.cost_price} onChange={(e) => updateItem(index, 'cost_price', e.target.value)} />
                <button type="button" className="btn btn-ghost" onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}>Hapus</button>
              </div>
            ))}
            <button type="button" className="btn btn-ghost" onClick={() => setItems((prev) => [...prev, { product_id: '', qty: 1, cost_price: 0 }])}>
              + Item
            </button>
          </div>

          <div className="full"><strong>Subtotal: {formatMoney(subtotal)}</strong></div>
          {error && <div className="alert alert-error full">{error}</div>}
          <div className="full actions">
            <button className="btn btn-primary" type="submit">Simpan Pembelian</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!detail} title="Detail Pembelian" onClose={() => setDetail(null)} wide>
        {detail && (
          <div className="print-doc" id="purchase-print">
            <div className="receipt-actions no-print">
              <button className="btn btn-primary" onClick={printPurchase}>Cetak</button>
            </div>
            <h2>Bukti Pembelian</h2>
            <p>{detail.invoice_no} · {detail.purchase_date}</p>
            <p>Supplier: {detail.supplier_name || '-'}</p>
            <table>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Qty</th>
                  <th>Harga</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detail.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product_name}</td>
                    <td>{item.qty}</td>
                    <td>{formatMoney(item.cost_price)}</td>
                    <td>{formatMoney(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p><strong>Total: {formatMoney(detail.subtotal)}</strong></p>
          </div>
        )}
      </Modal>
    </div>
  );
}
