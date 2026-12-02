import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from '@/components/ui/Toast';
import { toApiError } from '@/lib/api/errors';

/**
 * Global fallback for errors no screen handles itself:
 * 403 → role toast, 5xx / network → connection toast.
 * 409 / 422 are handled per code in the feature hooks (CLAUDE.md › Errors).
 * Queries can opt out with `meta: { silent: true }` (e.g. GET /me, which has its own screen).
 */
function notifyGlobal(error: unknown, silent: boolean) {
  if (silent) return;
  const apiError = toApiError(error);
  if (apiError.status === 403 || apiError.isNetwork) toast(apiError.message);
}

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => notifyGlobal(error, query.meta?.silent === true),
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
}

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { silent?: boolean };
    mutationMeta: { silent?: boolean };
  }
}
