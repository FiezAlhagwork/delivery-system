'use client';

import { useQuery } from '@tanstack/react-query';
import { toApiError } from '@/lib/api/errors';
import type { Permission } from '@/lib/api/types';
import { authKeys } from './keys';
import { getMe } from './services';

/** Codes that mean "this account may not use the app" (from /me or any later request). */
export const ACCOUNT_BLOCKED_CODES = ['ACCOUNT_NOT_AUTHORIZED', 'ACCOUNT_INACTIVE'] as const;

export const isAccountBlocked = (error: unknown) => {
  const { status, code } = toApiError(error);
  return status === 403 && (ACCOUNT_BLOCKED_CODES as readonly (string | null)[]).includes(code);
};

/**
 * The only place the role and permissions live. Never copy them to another store.
 * Retries network failures only; a 403 is an answer, shown by the dashboard gate.
 */
export function useMe() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: getMe,
    staleTime: 5 * 60_000,
    meta: { silent: true },
  });
}

/** Permission checks from the server's matrix (SRS §4.2). Hidden UI is a convenience only. */
export function usePermission() {
  const { data: me } = useMe();
  const can = (permission: Permission) => me?.permissions.includes(permission) ?? false;
  return { can, role: me?.role };
}
