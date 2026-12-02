'use client';

import { ClerkProvider, useAuth } from '@clerk/nextjs';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, type ReactNode } from 'react';
import { ToastProvider } from '@/components/ui/Toast';
import { setTokenGetter } from '@/lib/api/client';
import { env } from '@/lib/env';
import { createQueryClient } from '@/lib/query-client';

/** Hands Clerk's getToken to the axios layer once. No token is stored by us. */
function TokenBridge() {
  const { getToken } = useAuth();
  setTokenGetter(getToken);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <ClerkProvider publishableKey={env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <TokenBridge />
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      </QueryClientProvider>
    </ClerkProvider>
  );
}
