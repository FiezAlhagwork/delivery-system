import { z } from 'zod';
import type { DiscountMode, OfficeShareMode } from '@/lib/api/types';
import { optionalText } from '@/lib/validation';

const integer = (min: number, max: number, message: string) =>
  z
    .number({ error: 'أدخل رقماً' })
    .int('أدخل رقماً صحيحاً')
    .min(min, message)
    .max(max, message);

/** Money is an integer in the new Syrian pound. */
const money = z.number({ error: 'أدخل مبلغاً' }).int('المبلغ رقم صحيح بلا كسور').min(0, 'المبلغ لا يكون سالباً');

export const settingsSchema = z
  .object({
    office_name: optionalText(100, 'الاسم 100 حرف كحد أقصى'),
    office_phone: optionalText(30, 'الرقم 30 حرف كحد أقصى'),
    default_fee: money,
    default_office_share: money,
    office_share_mode: z.enum(['fixed', 'percent'] satisfies OfficeShareMode[], { error: 'اختر طريقة الحصة' }),
    office_share_percent: integer(0, 100, 'من 0 إلى 100'),
    discount_mode: z.enum(['none', 'fixed', 'percent'] satisfies DiscountMode[], { error: 'اختر نوع الخصم' }),
    discount_amount: money,
    discount_percent: integer(0, 100, 'من 0 إلى 100'),
    max_open_orders_per_captain: integer(1, 5, 'من 1 إلى 5'),
    work_day_start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'وقت غير صحيح'),
    invoice_show_old_currency: z.boolean(),
    alert_sound_enabled: z.boolean(),
    waiting_alert_minutes: integer(1, 1440, 'من 1 إلى 1440 دقيقة'),
    late_alert_minutes: integer(1, 1440, 'من 1 إلى 1440 دقيقة'),
  });

export type SettingsFormInput = z.input<typeof settingsSchema>;
export type SettingsFormOutput = z.output<typeof settingsSchema>;

/** The one text field of the cancel-reason and area forms (LookupListCard). */
export const cancelReasonText = z.string().trim().min(1, 'أدخل السبب').max(100, 'السبب 100 حرف كحد أقصى');
export const areaName = z.string().trim().min(1, 'أدخل اسم المنطقة').max(100, 'الاسم 100 حرف كحد أقصى');

export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_TYPES = ['image/png', 'image/jpeg'];
