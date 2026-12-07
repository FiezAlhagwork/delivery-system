import { z } from 'zod';
import { optionalText } from '@/lib/validation';

/** From 1 up to the balance; the server checks the upper bound (PAYMENT_EXCEEDS_BALANCE). */
export const paymentSchema = z.object({
  amount: z.number({ error: 'أدخل مبلغاً' }).int('المبلغ رقم صحيح بلا كسور').min(1, 'المبلغ 1 على الأقل'),
  note: optionalText(500, 'الملاحظة 500 حرف كحد أقصى'),
});
export type PaymentFormInput = z.input<typeof paymentSchema>;
export type PaymentFormOutput = z.output<typeof paymentSchema>;

export const cancelPaymentSchema = z.object({
  reason: z.string().trim().min(1, 'اكتب سبب الإلغاء').max(500, 'السبب 500 حرف كحد أقصى'),
});
export type CancelPaymentValues = z.infer<typeof cancelPaymentSchema>;
