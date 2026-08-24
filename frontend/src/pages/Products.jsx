import { useEffect, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';
import { formatMoney } from '../utils/format';

const empty = {
  category_id: '',
  sku: '',
  barcode: '',
  name: '',
  description: '',
  cost_price: 0,
  sell_price: 0,
  stock: 0,
  min_stock: 5,
  unit: 'pcs',
  is_active: true,
};

export default function Products() {
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    const [p, c] = await Promise.all([
      api.get('/products', { params: { q } }),
      api.get('/categories'),
    ]);
    setRows(p.data);
    setCategories(c.data);
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const t = setTimeout(() => load(), 250);
    return () => clearTimeout(t);
  }, [q]);

  function openCreate() {
    setEditingId(null);
    setForm(empty);
    setError('');
    setOpen(true);
  }

  function openEdit(row) {
    setEditingId(row.id);
    setForm({
      ...row,
      category_id: row.category_id || '',
      is_active: !!row.is_active,
    });
    setError('');
    setOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    try {
      const payload = { ...form, category_id: form.category_id || null };
      if (editingId) await api.put(`/products/${editingId}`, payload);
      else await api.post('/products', payload);
      setOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    }
  }

  async function remove(id) {
    if (!confirm('Hapus produk ini?')) return;
    await api.delete(`/products/${id}`);
    load();
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Produk</h1>
          <p>Kelola katalog, harga, dan stok</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>Tambah Produk</button>
      </div>

      <div className="toolbar panel">
        <input placeholder="Cari produk..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <section className="panel">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Nama</th>
              <th>Kategori</th>
              <th>Harga</th>
              <th>Stok</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className={row.stock <= row.min_stock ? 'row-warn' : ''}>
                <td>{row.sku}</td>
                <td>{row.name}</td>
                <td>{row.category_name || '-'}</td>
                <td>{formatMoney(row.sell_price)}</td>
                <td>{row.stock} {row.unit}</td>
                <td>{row.is_active ? 'Aktif' : 'Nonaktif'}</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => openEdit(row)}>Edit</button>
                  <button className="btn btn-ghost" onClick={() => remove(row.id)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Modal open={open} title={editingId ? 'Edit Produk' : 'Tambah Produk'} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={save}>
          <label>SKU<input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></label>
          <label>Barcode<input value={form.barcode || ''} onChange={(e) => setForm({ ...form, barcode: e.target.value })} /></label>
          <label className="full">Nama<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Kategori
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <option value="">-</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Satuan<input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></label>
          <label>Harga Modal<input type="number" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: e.target.value })} /></label>
          <label>Harga Jual<input type="number" required value={form.sell_price} onChange={(e) => setForm({ ...form, sell_price: e.target.value })} /></label>
          <label>Stok<input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label>
          <label>Min Stok<input type="number" value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: e.target.value })} /></label>
          <label className="full">Deskripsi<textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label className="checkbox">
            <input type="checkbox" checked={!!form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Aktif
          </label>
          {error && <div className="alert alert-error full">{error}</div>}
          <div className="full actions">
            <button type="submit" className="btn btn-primary">Simpan</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
