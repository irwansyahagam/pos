export function formatMoney(value, currency = 'Rp') {
  const n = Number(value || 0);
  return `${currency} ${n.toLocaleString('id-ID')}`;
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function monthStartISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export function paymentLabel(method) {
  const map = {
    cash: 'Tunai',
    card: 'Kartu',
    qris: 'QRIS',
    transfer: 'Transfer',
  };
  return map[method] || method;
}
