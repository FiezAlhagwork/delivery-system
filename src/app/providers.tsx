'use client';

import { arSA } from '@clerk/localizations';
import { ClerkProvider, useAuth } from '@clerk/nextjs';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ToastProvider } from '@/components/ui/Toast';
import { clerkAppearance } from '@/features/auth/clerk-appearance';
import { setTokenGetter } from '@/lib/api/client';
import { env } from '@/lib/env';
import { createQueryClient } from '@/lib/query-client';

/** Hands Clerk's getToken to the axios layer once. No token is stored by us. */
function TokenBridge() {
  const { getToken } = useAuth();
  setTokenGetter(getToken);
  return null;
}

/**
 * Drops every cached response when the Clerk user changes (sign out, sign in as someone else).
 * Without it the next user would see the previous user's /me and reach the dashboard.
 */
function SessionCacheReset({ client }: { client: QueryClient }) {
  const { isLoaded, userId } = useAuth();
  const current = isLoaded ? (userId ?? null) : undefined;
  const previous = useRef(current);

  useEffect(() => {
    if (current === undefined || current === previous.current) return;
    previous.current = current;
    client.getMutationCache().clear();
    void client.resetQueries();
  }, [client, current]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <ClerkProvider
      publishableKey={env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      localization={arSA}
      appearance={clerkAppearance}
    >
      <TokenBridge />
      <SessionCacheReset client={queryClient} />
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      </QueryClientProvider>
    </ClerkProvider>
  );
}
