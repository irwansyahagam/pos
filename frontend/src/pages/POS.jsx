import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';
import ReceiptPrint from '../components/ReceiptPrint';
import { formatMoney } from '../utils/format';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [q, setQ] = useState('');
  const [cart, setCart] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paid, setPaid] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [note, setNote] = useState('');
  const [nama, setnama] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState(null);

  async function load() {
    const [p, c, s] = await Promise.all([
      api.get('/products', { params: { q } }),
      api.get('/customers'),
      api.get('/settings'),
    ]);
    setProducts(p.data.filter((x) => x.is_active));
    setCustomers(c.data);
    setSettings(s.data);
  }

  useEffect(() => {
    load().catch((err) => setError(err.response?.data?.message || err.message));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/products', { params: { q } }).then((res) => {
        setProducts(res.data.filter((x) => x.is_active));
      });
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty * item.price - item.discount, 0),
    [cart]
  );
  const taxPercent = Number(settings?.tax_percent || 0);
  const tax = Math.round(((subtotal - Number(discount || 0)) * taxPercent) / 100);
  const total = Math.max(0, subtotal - Number(discount || 0) + tax);
  const change = Math.max(0, Number(paid || 0) - total);

  function addToCart(product) {
    setCart((prev) => {
      const exist = prev.find((x) => x.product_id === product.id);
      if (exist) {
        if (exist.qty + 1 > product.stock) {
          setError(`Stok ${product.name} tidak cukup`);
          return prev;
        }
        return prev.map((x) =>
          x.product_id === product.id ? { ...x, qty: x.qty + 1 } : x
        );
      }
      if (product.stock < 1) {
        setError(`Stok ${product.name} habis`);
        return prev;
      }
      setError('');
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: Number(product.sell_price),
          qty: 1,
          discount: 0,
          stock: product.stock,
        },
      ];
    });
  }

  function updateQty(productId, qty) {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product_id !== productId) return item;
          const nextQty = Math.max(0, Number(qty) || 0);
          if (nextQty > item.stock) {
            setError(`Stok ${item.name} maksimal ${item.stock}`);
            return item;
          }
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  }

  function clearCart() {
    setCart([]);
    setDiscount(0);
    setPaid(0);
    setNote('');
    setnama(''); 
    setError('');
  }

  async function checkout() {
    if (!cart.length) return setError('Keranjang masih kosong');
    if (Number(paid) < total) return setError('Nominal bayar kurang');

    setSaving(true);
    setError('');
    try {
      const { data } = await api.post('/sales', {
        customer_id: customerId || null,
        items: cart.map((item) => ({
          product_id: item.product_id,
          qty: item.qty,
          price: item.price,
          discount: item.discount,
        })),
        discount: Number(discount) || 0,
        tax,
        paid: Number(paid) || 0,
        payment_method: paymentMethod,
        note,
        nama, 
      });
      setReceipt(data);
      clearCart();
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan transaksi');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page pos-page">
      <div className="page-header">
        <div>
          <h1>Kasir POS</h1>
          <p>Scan/cari produk, isi keranjang, lalu cetak struk</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="pos-layout">
        <section className="panel pos-products">
          <div className="toolbar">
            <input
              placeholder="Cari nama, SKU, atau barcode..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoFocus
            />
          </div>
          <div className="product-grid">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                className="product-card"
                onClick={() => addToCart(p)}
                disabled={p.stock < 1}
              >
                <strong>{p.name}</strong>
                <span>{formatMoney(p.sell_price, settings?.currency)}</span>
                <small>Stok: {p.stock} {p.unit}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="panel pos-cart">
          <h2>Keranjang</h2>
          <label>
            Pelanggan
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Umum</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>
              Nama
              <input value={nama} onChange={(e) => setnama(e.target.value)} placeholder="Nama Pelanggan" />
            </label>

          <div className="cart-list">
            {cart.map((item) => (
              <div key={item.product_id} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <small>{formatMoney(item.price, settings?.currency)}</small>
                </div>
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) => updateQty(item.product_id, e.target.value)}
                />
                <strong>{formatMoney(item.qty * item.price - item.discount, settings?.currency)}</strong>
              </div>
            ))}
            {!cart.length && <p className="muted">Belum ada item</p>}
          </div>

          <div className="pos-summary">
            <div><span>Subtotal</span><strong>{formatMoney(subtotal, settings?.currency)}</strong></div>
            <label>
              Diskon
              <input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </label>
            <div><span>Pajak ({taxPercent}%)</span><strong>{formatMoney(tax, settings?.currency)}</strong></div>
            <div className="grand"><span>Total</span><strong>{formatMoney(total, settings?.currency)}</strong></div>
            <label>
              Metode Bayar
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="cash">Tunai</option>
                <option value="card">Kartu</option>
                <option value="qris">QRIS</option>
                <option value="transfer">Transfer</option>
              </select>
            </label>
            <label>
              Dibayar
              <input type="number" min="0" value={paid} onChange={(e) => setPaid(e.target.value)} />
            </label>
            <div className="quick-pay">
              <button type="button" className="btn btn-ghost" onClick={() => setPaid(total)}>Pas</button>
              <button type="button" className="btn btn-ghost" onClick={() => setPaid(Math.ceil(total / 10000) * 10000)}>Bulat</button>
            </div>
            <div><span>Kembalian</span><strong>{formatMoney(change, settings?.currency)}</strong></div>
            <label>
              Catatan
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Opsional" />
            </label>
          </div>

          <div className="pos-actions">
            <button type="button" className="btn btn-ghost" onClick={clearCart}>Reset</button>
            <button type="button" className="btn btn-primary" disabled={saving} onClick={checkout}>
              {saving ? 'Menyimpan...' : 'Bayar & Cetak'}
            </button>
          </div>
        </section>
      </div>

      <Modal open={!!receipt} title="Struk Transaksi" onClose={() => setReceipt(null)} wide>
        <ReceiptPrint sale={receipt} />
      </Modal>
    </div>
  );
}
