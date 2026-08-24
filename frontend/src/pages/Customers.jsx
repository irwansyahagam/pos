import { useEffect, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';

const empty = { code: '', name: '', phone: '', email: '', address: '' };

export default function Customers() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  async function load() {
    const { data } = await api.get('/customers', { params: { q } });
    setRows(data);
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [q]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...empty, code: `CUST-${Date.now().toString().slice(-6)}` });
    setError('');
    setOpen(true);
  }

  function openEdit(row) {
    setEditingId(row.id);
    setForm(row);
    setError('');
    setOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/customers/${editingId}`, form);
      else await api.post('/customers', form);
      setOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    }
  }

  async function remove(id) {
    if (!confirm('Hapus pelanggan?')) return;
    await api.delete(`/customers/${id}`);
    load();
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Pelanggan</h1>
          <p>Data pelanggan untuk transaksi & laporan</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>Tambah Pelanggan</button>
      </div>

      <div className="toolbar panel">
        <input placeholder="Cari pelanggan..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <section className="panel">
        <table>
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama</th>
              <th>Telepon</th>
              <th>Email</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.code}</td>
                <td>{row.name}</td>
                <td>{row.phone || '-'}</td>
                <td>{row.email || '-'}</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => openEdit(row)}>Edit</button>
                  <button className="btn btn-ghost" onClick={() => remove(row.id)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Modal open={open} title={editingId ? 'Edit Pelanggan' : 'Tambah Pelanggan'} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={save}>
          <label>Kode<input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></label>
          <label>Nama<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Telepon<input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>Email<input value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="full">Alamat<textarea value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
          {error && <div className="alert alert-error full">{error}</div>}
          <div className="full actions">
            <button className="btn btn-primary" type="submit">Simpan</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
