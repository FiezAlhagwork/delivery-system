import { z } from 'zod';
import { mobileField, optionalText } from '@/lib/validation';

export const captainSchema = z.object({
  name: z.string().trim().min(1, 'أدخل اسم الكابتن').max(100, 'الاسم 100 حرف كحد أقصى'),
  mobile: mobileField,
  notes: optionalText(500, 'الملاحظات 500 حرف كحد أقصى'),
});

export type CaptainFormInput = z.input<typeof captainSchema>;
export type CaptainFormOutput = z.output<typeof captainSchema>;

export const absenceSchema = z.object({
  note: optionalText(255, 'الملاحظة 255 حرف كحد أقصى'),
});

export type AbsenceFormInput = z.input<typeof absenceSchema>;
export type AbsenceFormOutput = z.output<typeof absenceSchema>;
