import { describe, expect, it } from 'vitest';
import { mobileField, optionalText } from '@/lib/validation';

describe('mobileField', () => {
  it.each(['0944123456', '+963 944 123 456', '00963944123456'])('accepts %s', (input) => {
    expect(mobileField.parse(input)).toBe('0944123456');
  });

  it('rejects an empty value with an Arabic message', () => {
    const result = mobileField.safeParse('  ');
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('أدخل رقم الموبايل');
  });

  it.each(['0844123456', '094412345', '09441234567', 'abc'])('rejects %s', (input) => {
    const result = mobileField.safeParse(input);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain('رقم موبايل غير صحيح');
  });
});

describe('optionalText', () => {
  const field = optionalText(5, 'طويل');

  it('turns empty text into null and trims', () => {
    expect(field.parse('   ')).toBeNull();
    expect(field.parse(' hi ')).toBe('hi');
  });

  it('enforces the max length', () => {
    expect(field.safeParse('123456').error?.issues[0]?.message).toBe('طويل');
  });
});
