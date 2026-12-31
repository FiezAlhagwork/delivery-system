import { describe, expect, it } from 'vitest';
import { paymentSchema } from '@/features/accounting/schemas';
import { captainSchema } from '@/features/captains/schemas';
import { customerSchema } from '@/features/customers/schemas';
import { settingsSchema } from '@/features/settings/schemas';
import { createUserSchema } from '@/features/users/schemas';

describe('payment', () => {
  it('needs at least 1 pound, whole', () => {
    expect(paymentSchema.safeParse({ amount: 0, note: '' }).error?.issues[0]?.message).toBe('المبلغ 1 على الأقل');
    expect(paymentSchema.safeParse({ amount: 1.5, note: '' }).success).toBe(false);
    expect(paymentSchema.parse({ amount: 20000, note: '' })).toEqual({ amount: 20000, note: null });
  });
});

describe('captain and customer', () => {
  it('normalize the mobile before submit', () => {
    expect(captainSchema.parse({ name: 'فايز', mobile: '+963 944 123 456', notes: '' }).mobile).toBe('0944123456');
    expect(customerSchema.parse({ name: 'أبو أحمد', mobile: '00963944123456' }).mobile).toBe('0944123456');
  });
});

describe('user', () => {
  it('lowercases the email and needs a role', () => {
    expect(createUserSchema.parse({ email: 'Staff@Office.COM', role: 'staff', name: '' })).toEqual({
      email: 'staff@office.com',
      role: 'staff',
      name: null,
    });
    expect(createUserSchema.safeParse({ email: 'x@office.com', role: 'owner', name: '' }).error?.issues[0]?.message).toBe(
      'اختر الدور',
    );
  });
});

describe('settings', () => {
  const valid = {
    office_name: 'E.GO',
    office_phone: '',
    default_fee: 5000,
    default_office_share: 1000,
    office_share_mode: 'percent',
    office_share_percent: 10,
    discount_mode: 'fixed',
    discount_amount: 50,
    discount_percent: 0,
    max_open_orders_per_captain: 2,
    work_day_start: '06:00',
    invoice_show_old_currency: true,
    alert_sound_enabled: true,
    waiting_alert_minutes: 10,
    late_alert_minutes: 60,
  };

  it('accepts the defaults', () => {
    expect(settingsSchema.safeParse(valid).success).toBe(true);
  });

  it('limits the office share percent to 0–100 and needs a known mode', () => {
    expect(settingsSchema.safeParse({ ...valid, office_share_percent: 101 }).error?.issues[0]?.message).toBe('من 0 إلى 100');
    expect(settingsSchema.safeParse({ ...valid, office_share_percent: 0 }).success).toBe(true);
    expect(settingsSchema.safeParse({ ...valid, office_share_mode: 'ratio' }).error?.issues[0]?.message).toBe(
      'اختر طريقة الحصة',
    );
  });

  it('limits open orders per captain to 1–5', () => {
    expect(settingsSchema.safeParse({ ...valid, max_open_orders_per_captain: 6 }).error?.issues[0]?.message).toBe(
      'من 1 إلى 5',
    );
  });

  it('checks the work day start time', () => {
    expect(settingsSchema.safeParse({ ...valid, work_day_start: '24:00' }).error?.issues[0]?.message).toBe('وقت غير صحيح');
  });
});
