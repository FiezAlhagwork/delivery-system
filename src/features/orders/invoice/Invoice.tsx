import type { Invoice as InvoiceData } from '@/lib/api/types';
import { formatDate, formatMoney, formatTime } from '@/lib/format';
import './invoice.css';

/** Default brand, used when the office has not set its own name / logo in the settings. */
const DEFAULT_OFFICE_NAME = 'E.GO Delivery';
const DEFAULT_LOGO = '/brand/logo-dark.svg';

/** The 80mm invoice, exactly as the server sends it (GET /orders/{id}/invoice). No item prices. */
export function Invoice({ invoice }: { invoice: InvoiceData }) {
  const { office } = invoice;
  return (
    <article className="invoice">
      <header className="invoice-head">
        {/* eslint-disable-next-line @next/next/no-img-element -- printed as is, no image optimization */}
        <img className="invoice-logo" src={office.logo_url ?? DEFAULT_LOGO} alt="" />
        <div className="invoice-office">{office.name ?? DEFAULT_OFFICE_NAME}</div>
        {office.phone ? (
          <div className="invoice-phone" dir="ltr">
            {office.phone}
          </div>
        ) : null}
      </header>

      {invoice.is_duplicate ? <div className="invoice-duplicate">نسخة مكررة</div> : null}

      <div className="invoice-number">
        <span className="invoice-number-label">رقم الطلب</span>
        <span className="invoice-number-value">{invoice.order_number}</span>
      </div>

      <div className="invoice-meta">
        <div>
          <span className="invoice-meta-label">التاريخ</span>
          <span className="invoice-nowrap">{formatDate(invoice.created_at)}</span>
        </div>
        <div>
          <span className="invoice-meta-label">الوقت</span>
          <span className="invoice-nowrap">{formatTime(invoice.created_at)}</span>
        </div>
      </div>

      <table className="invoice-table">
        <tbody>
          <tr>
            <th>الزبون</th>
            <td>{invoice.customer_name}</td>
          </tr>
          <tr>
            <th>الموبايل</th>
            <td dir="ltr" className="invoice-ltr">
              {invoice.customer_mobile}
            </td>
          </tr>
          <tr>
            <th>الكابتن</th>
            <td>{invoice.captain_name}</td>
          </tr>
        </tbody>
      </table>

      <section className="invoice-section">
        <h3 className="invoice-section-title">العنوان</h3>
        <p className="invoice-text">{invoice.address_text}</p>
      </section>

      <section className="invoice-section">
        <h3 className="invoice-section-title">الطلب</h3>
        <p className="invoice-text">{invoice.body}</p>
      </section>

      {invoice.notes ? (
        <section className="invoice-section">
          <h3 className="invoice-section-title">ملاحظات</h3>
          <p className="invoice-text">{invoice.notes}</p>
        </section>
      ) : null}

      <div className="invoice-fee">
        <div className="invoice-fee-row">
          <span>الأجرة</span>
          <span className="invoice-fee-amount invoice-nowrap">{formatMoney(invoice.fee)} ل.س</span>
        </div>
        {invoice.fee_old_currency !== null ? (
          <div className="invoice-fee-row invoice-fee-old">
            <span>بالعملة القديمة</span>
            <span className="invoice-nowrap">{formatMoney(invoice.fee_old_currency)} ل.س</span>
          </div>
        ) : null}
      </div>

      <footer className="invoice-foot">
        <div className="invoice-thanks">شكراً لكم</div>
        {office.phone ? (
          <div dir="ltr" className="invoice-ltr">
            {office.phone}
          </div>
        ) : null}
      </footer>
    </article>
  );
}
