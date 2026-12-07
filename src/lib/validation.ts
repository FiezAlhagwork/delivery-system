import { z } from 'zod';
import { normalizePhone } from './format';

/**
 * Mobile input: accepts +963 / 00963 / spaces, normalizes to 09XXXXXXXX before submit.
 * Shared by every feature that takes a mobile number (customers, captains).
 */
export const mobileField = z
  .string()
  .trim()
  .min(1, 'أدخل رقم الموبايل')
  .transform(normalizePhone)
  .pipe(z.string().regex(/^09\d{8}$/, 'رقم موبايل غير صحيح، مثال: 0944123456'));

/** Optional free text: empty becomes null, as the API expects. */
export const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((v) => (v === '' ? null : v));
