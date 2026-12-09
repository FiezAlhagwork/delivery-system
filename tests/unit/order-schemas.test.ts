import { describe, expect, it } from 'vitest';
import { cancelSchema, money, newCustomerSchema, orderSchema } from '@/features/orders/schemas';

const firstMessage = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message;

describe('money', () => {
  it('accepts whole pounds from 0', () => {
    expect(money.parse(0)).toBe(0);
    expect(money.parse(15000)).toBe(15000);
  });

  it('rejects decimals and negatives in Arabic', () => {
    expect(firstMessage(money.safeParse(10.5))).toBe('المبلغ رقم صحيح بلا كسور');
    expect(firstMessage(money.safeParse(-1))).toBe('المبلغ لا يكون سالباً');
    expect(firstMessage(money.safeParse(undefined))).toBe('أدخل مبلغاً');
  });
});

describe('orderSchema', () => {
  it('trims the body and turns empty notes into null', () => {
    expect(orderSchema.parse({ body: '  2 كيلو بندورة ', notes: '', fee: 5000 })).toEqual({
      body: '2 كيلو بندورة',
      notes: null,
      fee: 5000,
    });
  });

  it('requires the body', () => {
    expect(firstMessage(orderSchema.safeParse({ body: ' ', notes: '', fee: 0 }))).toBe('اكتب نص الطلب');
  });
});

it('a new customer needs a name and an address', () => {
  const result = newCustomerSchema.safeParse({ name: '', address: '' });
  expect(result.error?.issues.map((i) => i.message)).toEqual(['أدخل اسم الزبون (ولو لقباً)', 'أدخل العنوان']);
});

it('cancelling needs a reason', () => {
  expect(firstMessage(cancelSchema.safeParse({ cancel_note: '' }))).toBe('اختر سبب الإلغاء');
  expect(cancelSchema.parse({ cancel_reason_id: 2, cancel_note: ' ' })).toEqual({ cancel_reason_id: 2, cancel_note: null });
});
