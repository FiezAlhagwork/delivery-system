import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axiosError } from '../helpers/axios-error';
import { handleFormError, toastActionError } from '@/lib/api/form-errors';

const toast = vi.hoisted(() => vi.fn());
vi.mock('@/components/ui/Toast', () => ({ toast }));

beforeEach(() => toast.mockClear());

describe('handleFormError', () => {
  it('puts 422 messages next to their fields, without a toast', () => {
    const setError = vi.fn();
    handleFormError(axiosError(422, { errors: { name: ['مطلوب'] } }), setError);
    expect(setError).toHaveBeenCalledWith('name', expect.objectContaining({ message: 'مطلوب' }), expect.anything());
    expect(toast).not.toHaveBeenCalled();
  });

  it('puts a mapped business code under its field', () => {
    const setError = vi.fn();
    const error = handleFormError(
      axiosError(409, { code: 'CAPTAIN_MOBILE_TAKEN', message: 'الرقم لكابتن آخر' }),
      setError,
      { CAPTAIN_MOBILE_TAKEN: 'mobile' },
    );
    expect(error.code).toBe('CAPTAIN_MOBILE_TAKEN');
    expect(setError).toHaveBeenCalledWith('mobile', { type: 'server', message: 'الرقم لكابتن آخر' }, { shouldFocus: true });
    expect(toast).not.toHaveBeenCalled();
  });

  it('toasts an unmapped code with the server message', () => {
    handleFormError(axiosError(409, { code: 'ORDER_FINAL', message: 'الطلب منتهي' }), vi.fn());
    expect(toast).toHaveBeenCalledWith('الطلب منتهي');
  });

  it.each([403, 0, 500])('leaves status %i to the global handler (no second toast)', (status) => {
    handleFormError(axiosError(status), vi.fn());
    expect(toast).not.toHaveBeenCalled();
  });
});

describe('toastActionError', () => {
  it('toasts the server message and returns the error', () => {
    const error = toastActionError(axiosError(409, { code: 'LAST_MANAGER', message: 'آخر مدير' }));
    expect(toast).toHaveBeenCalledWith('آخر مدير');
    expect(error.code).toBe('LAST_MANAGER');
  });
});
