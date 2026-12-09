import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axiosError } from '../helpers/axios-error';
import { GENERIC_MESSAGES } from '@/lib/api/errors';
import { createQueryClient } from '@/lib/query-client';

const toast = vi.hoisted(() => vi.fn());
vi.mock('@/components/ui/Toast', () => ({ toast }));

beforeEach(() => toast.mockClear());

const fail = (error: unknown, key: string[] = ['orders'], silent = false) => {
  const client = createQueryClient();
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  const run = client
    .fetchQuery({ queryKey: key, queryFn: () => Promise.reject(error), retry: false, meta: { silent } })
    .catch(() => undefined);
  return { run, invalidate };
};

describe('global error handling', () => {
  it('toasts the role message on 403', async () => {
    await fail(axiosError(403)).run;
    expect(toast).toHaveBeenCalledWith(GENERIC_MESSAGES.forbidden);
  });

  it('toasts the connection message on network errors', async () => {
    await fail(axiosError(0)).run;
    expect(toast).toHaveBeenCalledWith(GENERIC_MESSAGES.network);
  });

  it('leaves 409 / 422 to the screens', async () => {
    await fail(axiosError(409, { code: 'ORDER_FINAL', message: 'م' })).run;
    await fail(axiosError(422, { message: 'م' })).run;
    expect(toast).not.toHaveBeenCalled();
  });

  it('stays quiet for silent queries', async () => {
    await fail(axiosError(0), ['orders'], true).run;
    expect(toast).not.toHaveBeenCalled();
  });

  it('refetches /me when the account is blocked mid-session, without a toast', async () => {
    const { run, invalidate } = fail(axiosError(403, { code: 'ACCOUNT_INACTIVE', message: 'م' }));
    await run;
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['me'] });
    expect(toast).not.toHaveBeenCalled();
  });

  it('does not loop when /me itself is blocked', async () => {
    const { run, invalidate } = fail(axiosError(403, { code: 'ACCOUNT_INACTIVE', message: 'م' }), ['me'], true);
    await run;
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe('retry', () => {
  const retry = createQueryClient().getDefaultOptions().queries?.retry as (n: number, e: unknown) => boolean;

  it('retries network failures twice', () => {
    expect(retry(0, axiosError(0))).toBe(true);
    expect(retry(1, axiosError(503))).toBe(true);
    expect(retry(2, axiosError(0))).toBe(false);
  });

  it('never retries 4xx answers', () => {
    expect(retry(0, axiosError(403))).toBe(false);
    expect(retry(0, axiosError(409))).toBe(false);
  });
});
