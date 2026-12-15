import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Invoice } from '@/features/orders/invoice/Invoice';
import type { Invoice as InvoiceData } from '@/lib/api/types';

const invoice: InvoiceData = {
  office: { name: 'E.GO Delivery', phone: null, logo_url: null },
  order_number: 1068,
  created_at: '2026-12-15T10:30:00+03:00',
  customer_name: 'أبو أحمد',
  customer_mobile: '0944123456',
  address_text: 'المزة، جانب الجامع',
  body: 'خبز 2 ربطة\n\nلبن 1 كيلو\r\nدوا من الصيدلية',
  notes: null,
  fee: 200,
  fee_old_currency: null,
  captain_name: 'فايز',
  is_duplicate: false,
  whatsapp_url: 'https://wa.me/963944123456',
};

it('puts each order line in its own row with a blank price cell', () => {
  const { container } = render(<Invoice invoice={invoice} />);
  const rows = container.querySelectorAll('.invoice-items tbody tr');
  expect([...rows].map((row) => row.firstElementChild?.textContent)).toEqual([
    'خبز 2 ربطة',
    'لبن 1 كيلو',
    'دوا من الصيدلية',
  ]);
  rows.forEach((row) => expect(row.lastElementChild).toBeEmptyDOMElement());
});

it('prints the fee, with blank items total and grand total for the captain', () => {
  const { container } = render(<Invoice invoice={invoice} />);
  const box = container.querySelector('.invoice-fee') as HTMLElement;
  expect(within(box).getByText('الأجرة')).toBeInTheDocument();
  expect(box).toHaveTextContent('200 ل.س');
  for (const label of ['سعر الأغراض', 'المجموع']) {
    expect(within(box).getByText(label).nextElementSibling).toBeEmptyDOMElement();
  }
  expect(screen.queryByText('نسخة مكررة')).not.toBeInTheDocument();
});
