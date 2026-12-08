import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from '@/components/ui/Toast';
import { toApiError } from '@/lib/api/errors';
import { authKeys } from '@/lib/auth/keys';
import { isAccountBlocked } from '@/lib/auth/use-me';

/**
 * Global fallback for errors no screen handles itself:
 * account blocked (deactivated mid-session) → refetch /me, the gate shows the no-access page;
 * 403 → role toast; 5xx / network → connection toast.
 * 409 / 422 are handled per code in the feature hooks (CLAUDE.md › Errors).
 * Queries can opt out with `meta: { silent: true }` (e.g. GET /me, which has its own screen).
 */
export function createQueryClient() {
  const notifyGlobal = (error: unknown, silent: boolean, fromMe = false) => {
    // /me itself answering 403 is handled by the gate; refetching it here would loop forever.
    if (isAccountBlocked(error) && !fromMe) {
      void client.invalidateQueries({ queryKey: authKeys.me });
      return;
    }
    if (silent) return;
    const apiError = toApiError(error);
    if (apiError.status === 403 || apiError.isNetwork) toast(apiError.message);
  };

  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) =>
        notifyGlobal(error, query.meta?.silent === true, query.queryKey[0] === authKeys.me[0]),
    }),
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) =>
        notifyGlobal(error, mutation.meta?.silent === true),
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        // Retry only network / 5xx. 4xx are answers, not failures.
        retry: (failureCount, error) => toApiError(error).isNetwork && failureCount < 2,
      },
      mutations: { retry: false },
    },
  });
  return client;
}

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { silent?: boolean };
    mutationMeta: { silent?: boolean };
  }
}
