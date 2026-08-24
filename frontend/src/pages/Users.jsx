import { useEffect, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';

const empty = { name: '', username: '', password: '', role: 'kasir', is_active: true };

export default function Users() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  async function load() {
    const { data } = await api.get('/users');
    setRows(data);
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditingId(null);
    setForm(empty);
    setError('');
    setOpen(true);
  }

  function openEdit(row) {
    setEditingId(row.id);
    setForm({ ...row, password: '', is_active: !!row.is_active });
    setError('');
    setOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/users/${editingId}`, form);
      else await api.post('/users', form);
      setOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    }
  }

  async function remove(id) {
    if (!confirm('Hapus user?')) return;
    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Pengguna</h1>
          <p>Kelola akun admin dan kasir</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>Tambah User</button>
      </div>

      <section className="panel">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Username</th>
              <th>Role</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.username}</td>
                <td>{row.role}</td>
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

      <Modal open={open} title={editingId ? 'Edit User' : 'Tambah User'} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={save}>
          <label>Nama<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Username<input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>
          <label>Password
            <input
              type="password"
              required={!editingId}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={editingId ? 'Kosongkan jika tidak diganti' : ''}
            />
          </label>
          <label>Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="admin">Admin</option>
              <option value="kasir">Kasir</option>
            </select>
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={!!form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Aktif
          </label>
          {error && <div className="alert alert-error full">{error}</div>}
          <div className="full actions">
            <button className="btn btn-primary" type="submit">Simpan</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
