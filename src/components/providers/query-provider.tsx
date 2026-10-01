'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

/**
 * TanStack Query root provider. One client per browser session (useState —
 * NOT a module singleton, so SSR/streaming never shares cache across requests).
 *
 * Defaults tuned for an app whose fresh data comes from RSC/`use cache`:
 * client queries are for per-viewer, always-fresh reads → short staleTime,
 * refetch on focus ON (the default) so returning to the tab is cheap-fresh.
 */
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' ? (
        <ReactQueryDevtools initialIsOpen={false} />
      ) : null}
    </QueryClientProvider>
  );
}
