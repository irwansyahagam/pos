import { useEffect, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';

export default function Categories() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  async function load() {
    const { data } = await api.get('/categories');
    setRows(data);
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditingId(null);
    setForm({ name: '', description: '' });
    setError('');
    setOpen(true);
  }

  function openEdit(row) {
    setEditingId(row.id);
    setForm({ name: row.name, description: row.description || '' });
    setError('');
    setOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/categories/${editingId}`, form);
      else await api.post('/categories', form);
      setOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    }
  }

  async function remove(id) {
    if (!confirm('Hapus kategori?')) return;
    await api.delete(`/categories/${id}`);
    load();
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Kategori</h1>
          <p>Kelompokkan produk untuk memudahkan kasir</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>Tambah Kategori</button>
      </div>

      <section className="panel">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Deskripsi</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.description || '-'}</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => openEdit(row)}>Edit</button>
                  <button className="btn btn-ghost" onClick={() => remove(row.id)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Modal open={open} title={editingId ? 'Edit Kategori' : 'Tambah Kategori'} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={save}>
          <label className="full">Nama<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="full">Deskripsi<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          {error && <div className="alert alert-error full">{error}</div>}
          <div className="full actions">
            <button className="btn btn-primary" type="submit">Simpan</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
