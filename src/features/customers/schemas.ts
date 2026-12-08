import { z } from 'zod';
import { mobileField, optionalText } from '@/lib/validation';

export const customerSchema = z.object({
  name: z.string().trim().min(1, 'أدخل اسم الزبون (ولو لقباً)').max(100, 'الاسم 100 حرف كحد أقصى'),
  mobile: mobileField,
});

export type CustomerFormInput = z.input<typeof customerSchema>;
export type CustomerFormOutput = z.output<typeof customerSchema>;

export const addressSchema = z.object({
  label: optionalText(50, 'التسمية 50 حرف كحد أقصى'),
  text: z.string().trim().min(1, 'أدخل العنوان').max(500, 'العنوان 500 حرف كحد أقصى'),
  /** Required by the form while active areas exist (checked in AddressFormDialog). */
  area_id: z.number().int().positive().nullable(),
});

export type AddressFormInput = z.input<typeof addressSchema>;
export type AddressFormOutput = z.output<typeof addressSchema>;
