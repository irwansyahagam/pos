import { formatMoney, paymentLabel } from '../utils/format';

export default function ReceiptPrint({ sale, autoPrint = false }) {
  if (!sale) return null;
  const settings = sale.settings || {};
  const currency = settings.currency || 'Rp';

  function handlePrint() {
    window.print();
  }

  return (
    <div className="receipt-wrap">
      <div className="receipt-actions no-print">
        <button type="button" className="btn btn-primary" onClick={handlePrint}>
          Cetak Struk
        </button>
      </div>

      <div className="receipt" id="receipt-print">
        <div className="receipt-store">
          <h2>{settings.store_name || 'POS React Store'}</h2>
          {settings.store_address && <p>{settings.store_address}</p>}
          {settings.store_phone && <p>Telp: {settings.store_phone}</p>}
          {settings.store_email && <p>{settings.store_email}</p>}
        </div>

        <div className="receipt-meta">
          <div><span>No</span><strong>{sale.invoice_no}</strong></div>
          <div><span>Tanggal</span><strong>{sale.sale_date}</strong></div>
          <div><span>Kasir</span><strong>{sale.cashier_name}</strong></div>
          <div><span>Pelanggan</span><strong>{sale.customer_name || 'Umum'}</strong></div>
          <div><span>Bayar</span><strong>{paymentLabel(sale.payment_method)}</strong></div>
        </div>

        <table className="receipt-items">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Harga</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {(sale.items || []).map((item) => (
              <tr key={item.id || `${item.product_id}-${item.product_name}`}>
                <td>{item.product_name}</td>
                <td>{item.qty}</td>
                <td>{formatMoney(item.price, currency)}</td>
                <td>{formatMoney(item.subtotal, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="receipt-totals">
          <div><span>Subtotal</span><strong>{formatMoney(sale.subtotal, currency)}</strong></div>
          <div><span>Diskon</span><strong>{formatMoney(sale.discount, currency)}</strong></div>
          <div><span>Pajak</span><strong>{formatMoney(sale.tax, currency)}</strong></div>
          <div className="grand"><span>Total</span><strong>{formatMoney(sale.total, currency)}</strong></div>
          <div><span>Dibayar</span><strong>{formatMoney(sale.paid, currency)}</strong></div>
          <div><span>Kembali</span><strong>{formatMoney(sale.change_amount, currency)}</strong></div>
        </div>

        {settings.receipt_footer && <p className="receipt-footer">{settings.receipt_footer}</p>}
      </div>

      {autoPrint ? (
        <script
          dangerouslySetInnerHTML={{
            __html: 'setTimeout(function(){window.print()}, 300)',
          }}
        />
      ) : null}
    </div>
  );
}
