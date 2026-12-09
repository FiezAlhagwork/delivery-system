import { describe, expect, it, vi } from 'vitest';
import { axiosError } from '../helpers/axios-error';
import { ApiError, applyFieldErrors, GENERIC_MESSAGES, toApiError } from '@/lib/api/errors';

describe('toApiError', () => {
  it('keeps 422 field messages', () => {
    const error = toApiError(
      axiosError(422, { message: 'البيانات غير صحيحة', errors: { mobile: ['الرقم مستخدم'], bad: 'x' } }),
    );
    expect(error.status).toBe(422);
    expect(error.message).toBe('البيانات غير صحيحة');
    expect(error.fields).toEqual({ mobile: ['الرقم مستخدم'] });
  });

  it('keeps a 409 code, message and context', () => {
    const error = toApiError(
      axiosError(409, { code: 'MOBILE_TAKEN', message: 'الرقم لزبون آخر', context: { customer_id: 7 } }),
    );
    expect(error.code).toBe('MOBILE_TAKEN');
    expect(error.message).toBe('الرقم لزبون آخر');
    expect(error.context).toEqual({ customer_id: 7 });
    expect(error.isNetwork).toBe(false);
  });

  it('shows the role message for a 403 without a code, never the server text', () => {
    const error = toApiError(axiosError(403, { message: 'This action is unauthorized.' }));
    expect(error.message).toBe(GENERIC_MESSAGES.forbidden);
  });

  it('keeps the /me 403 code and message', () => {
    const error = toApiError(axiosError(403, { code: 'ACCOUNT_INACTIVE', message: 'الحساب موقوف' }));
    expect(error.code).toBe('ACCOUNT_INACTIVE');
    expect(error.message).toBe('الحساب موقوف');
  });

  it.each([0, 500, 503])('status %i is a network error with the Arabic message', (status) => {
    const error = toApiError(axiosError(status, { message: 'Server Error' }));
    expect(error.isNetwork).toBe(true);
    expect(error.message).toBe(GENERIC_MESSAGES.network);
  });

  it('falls back to a generic message when there is none', () => {
    expect(toApiError(axiosError(409, {})).message).toBe(GENERIC_MESSAGES.unknown);
    expect(toApiError(new Error('boom')).message).toBe(GENERIC_MESSAGES.unknown);
  });

  it('returns an ApiError unchanged', () => {
    const original = new ApiError({ status: 409, code: 'X', message: 'م' });
    expect(toApiError(original)).toBe(original);
  });
});

describe('applyFieldErrors', () => {
  it('sets each 422 field and focuses the first', () => {
    const setError = vi.fn();
    const applied = applyFieldErrors(
      axiosError(422, { errors: { name: ['الاسم مطلوب'], mobile: ['الرقم خطأ'] } }),
      setError,
    );
    expect(applied).toBe(true);
    expect(setError).toHaveBeenNthCalledWith(1, 'name', { type: 'server', message: 'الاسم مطلوب' }, { shouldFocus: true });
    expect(setError).toHaveBeenNthCalledWith(2, 'mobile', { type: 'server', message: 'الرقم خطأ' }, { shouldFocus: false });
  });

  it('ignores anything that is not 422', () => {
    const setError = vi.fn();
    expect(applyFieldErrors(axiosError(409, { code: 'X' }), setError)).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});
