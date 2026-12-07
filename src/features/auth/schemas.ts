import { z } from 'zod';

const email = z.email('أدخل إيميلاً صحيحاً').trim().toLowerCase();
const newPassword = z.string().min(8, 'كلمة السر 8 أحرف على الأقل');
const code = z.string().trim().regex(/^\d{6}$/, 'الرمز 6 أرقام');

export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'أدخل كلمة السر'),
});

export const signUpSchema = z
  .object({ email, password: newPassword, confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    path: ['confirm'],
    message: 'كلمتا السر غير متطابقتين',
  });

export const emailSchema = z.object({ email });
export const codeSchema = z.object({ code });
export const newPasswordSchema = z.object({ password: newPassword });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type EmailValues = z.infer<typeof emailSchema>;
export type CodeValues = z.infer<typeof codeSchema>;
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
