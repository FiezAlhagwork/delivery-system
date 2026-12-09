import { expect, it } from 'vitest';
import { axiosError } from '../helpers/axios-error';
import { isAccountBlocked } from '@/lib/auth/use-me';

it.each([
  [403, 'ACCOUNT_NOT_AUTHORIZED', true],
  [403, 'ACCOUNT_INACTIVE', true],
  [403, undefined, false],
  [409, 'ACCOUNT_INACTIVE', false],
  [401, undefined, false],
])('status %i with code %s → blocked: %s', (status, code, blocked) => {
  expect(isAccountBlocked(axiosError(status, { code, message: 'م' }))).toBe(blocked);
});
