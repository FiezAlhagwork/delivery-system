import { z } from 'zod';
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
    max_open_orders_per_captain: integer(1, 5, 'من 1 إلى 5'),
    work_day_start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'وقت غير صحيح'),
    invoice_show_old_currency: z.boolean(),
    alert_sound_enabled: z.boolean(),
    waiting_alert_minutes: integer(1, 1440, 'من 1 إلى 1440 دقيقة'),
    late_alert_minutes: integer(1, 1440, 'من 1 إلى 1440 دقيقة'),
  });

export type SettingsFormInput = z.input<typeof settingsSchema>;
export type SettingsFormOutput = z.output<typeof settingsSchema>;

export const cancelReasonSchema = z.object({
  text: z.string().trim().min(1, 'أدخل السبب').max(100, 'السبب 100 حرف كحد أقصى'),
});

export type CancelReasonFormValues = z.infer<typeof cancelReasonSchema>;

export const areaSchema = z.object({
  name: z.string().trim().min(1, 'أدخل اسم المنطقة').max(100, 'الاسم 100 حرف كحد أقصى'),
});

export type AreaFormValues = z.infer<typeof areaSchema>;

export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_TYPES = ['image/png', 'image/jpeg'];
