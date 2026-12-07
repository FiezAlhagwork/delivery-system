import { z } from 'zod';
import { optionalText } from '@/lib/validation';

/** Money is an integer in the new Syrian pound. */
export const money = z
  .number({ error: 'أدخل مبلغاً' })
  .int('المبلغ رقم صحيح بلا كسور')
  .min(0, 'المبلغ لا يكون سالباً');

const body = z.string().trim().min(1, 'اكتب نص الطلب').max(2000, 'النص 2000 حرف كحد أقصى');
const notes = optionalText(1000, 'الملاحظات 1000 حرف كحد أقصى');

export const orderSchema = z.object({
  body,
  notes,
  fee: money,
});
export type OrderFormInput = z.input<typeof orderSchema>;
export type OrderFormOutput = z.output<typeof orderSchema>;

export const newCustomerSchema = z.object({
  name: z.string().trim().min(1, 'أدخل اسم الزبون (ولو لقباً)').max(100, 'الاسم 100 حرف كحد أقصى'),
  address: z.string().trim().min(1, 'أدخل العنوان').max(500, 'العنوان 500 حرف كحد أقصى'),
});
export type NewCustomerValues = z.infer<typeof newCustomerSchema>;

export const editOrderSchema = z.object({ body, notes, fee: money, address_id: z.number() });
export type EditOrderInput = z.input<typeof editOrderSchema>;
export type EditOrderOutput = z.output<typeof editOrderSchema>;

export const shareSchema = z.object({ office_share: money });
export type ShareValues = z.infer<typeof shareSchema>;

export const cancelSchema = z.object({
  cancel_reason_id: z.number({ error: 'اختر سبب الإلغاء' }),
  cancel_note: optionalText(500, 'الملاحظة 500 حرف كحد أقصى'),
});
export type CancelInput = z.input<typeof cancelSchema>;
export type CancelOutput = z.output<typeof cancelSchema>;
