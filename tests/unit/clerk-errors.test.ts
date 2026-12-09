import { describe, expect, it, vi } from 'vitest';
import { applyClerkError, clerkErrorCode, clerkErrorField, clerkErrorMessage } from '@/features/auth/clerk-errors';

const clerk = (code: string) => ({ errors: [{ code, message: 'English text' }] });

describe('clerk errors', () => {
  it('reads the code from the errors array or the error itself', () => {
    expect(clerkErrorCode(clerk('form_password_incorrect'))).toBe('form_password_incorrect');
    expect(clerkErrorCode({ code: 'network_error' })).toBe('network_error');
    expect(clerkErrorCode('nope')).toBeNull();
  });

  it('maps known codes to Arabic and never returns English', () => {
    expect(clerkErrorMessage(clerk('form_password_incorrect'))).toBe('كلمة السر غير صحيحة');
    expect(clerkErrorMessage(clerk('something_new'))).toBe('تعذّر إكمال العملية، حاول مرة أخرى');
    expect(clerkErrorMessage(new Error('Some English'))).not.toMatch(/[a-z]/i);
  });

  it.each([
    ['form_identifier_not_found', 'email'],
    ['form_param_format_invalid', 'email'],
    ['form_password_pwned', 'password'],
    ['form_code_incorrect', 'code'],
    ['verification_expired', 'code'],
    ['too_many_requests', null],
  ])('%s belongs to %s', (code, field) => {
    expect(clerkErrorField(clerk(code))).toBe(field);
  });

  it('shows the error under the field when the form has it', () => {
    const setField = vi.fn();
    const setForm = vi.fn();
    applyClerkError(clerk('form_password_incorrect'), ['email', 'password'], setField, setForm);
    expect(setField).toHaveBeenCalledWith('password', 'كلمة السر غير صحيحة');
    expect(setForm).not.toHaveBeenCalled();
  });

  it('falls back to the form error when the field is not on the form', () => {
    const setField = vi.fn();
    const setForm = vi.fn();
    applyClerkError(clerk('form_code_incorrect'), ['email', 'password'], setField, setForm);
    expect(setForm).toHaveBeenCalledWith('الرمز غير صحيح');
    expect(setField).not.toHaveBeenCalled();
  });
});
