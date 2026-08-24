import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Settings() {
  const [form, setForm] = useState({
    store_name: '',
    store_address: '',
    store_phone: '',
    store_email: '',
    tax_percent: 0,
    receipt_footer: '',
    currency: 'Rp',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/settings').then((res) => setForm(res.data));
  }, []);

  async function save(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.put('/settings', form);
      setMessage('Pengaturan berhasil disimpan');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Pengaturan Toko</h1>
          <p>Data toko muncul di struk dan laporan cetak</p>
        </div>
      </div>

      <section className="panel">
        <form className="form-grid" onSubmit={save}>
          <label>Nama Toko
            <input required value={form.store_name || ''} onChange={(e) => setForm({ ...form, store_name: e.target.value })} />
          </label>
          <label>Mata Uang
            <input value={form.currency || 'Rp'} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
          </label>
          <label>Telepon
            <input value={form.store_phone || ''} onChange={(e) => setForm({ ...form, store_phone: e.target.value })} />
          </label>
          <label>Email
            <input value={form.store_email || ''} onChange={(e) => setForm({ ...form, store_email: e.target.value })} />
          </label>
          <label className="full">Alamat
            <textarea value={form.store_address || ''} onChange={(e) => setForm({ ...form, store_address: e.target.value })} />
          </label>
          <label>Pajak (%)
            <input type="number" min="0" step="0.01" value={form.tax_percent || 0} onChange={(e) => setForm({ ...form, tax_percent: e.target.value })} />
          </label>
          <label className="full">Footer Struk
            <textarea value={form.receipt_footer || ''} onChange={(e) => setForm({ ...form, receipt_footer: e.target.value })} />
          </label>
          {message && <div className="alert alert-success full">{message}</div>}
          {error && <div className="alert alert-error full">{error}</div>}
          <div className="full actions">
            <button className="btn btn-primary" type="submit">Simpan Pengaturan</button>
          </div>
        </form>
      </section>
    </div>
  );
}
