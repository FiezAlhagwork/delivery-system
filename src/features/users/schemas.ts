import { z } from 'zod';
import { optionalText } from '@/lib/validation';

const role = z.enum(['admin', 'staff'], { error: 'اختر الدور' });
const name = optionalText(100, 'الاسم 100 حرف كحد أقصى');

export const createUserSchema = z.object({
  email: z.email('أدخل إيميلاً صحيحاً').trim().toLowerCase().max(255, 'الإيميل طويل جداً'),
  role,
  name,
});

export const updateUserSchema = z.object({ role, name });

export type CreateUserFormInput = z.input<typeof createUserSchema>;
export type CreateUserFormOutput = z.output<typeof createUserSchema>;
export type UpdateUserFormInput = z.input<typeof updateUserSchema>;
export type UpdateUserFormOutput = z.output<typeof updateUserSchema>;
