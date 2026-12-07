import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { RetryButton } from '@/components/ui/QueryState';
import { toApiError } from '@/lib/api/errors';
import { BackLink } from './BackLink';
import { PageShell } from './PageShell';

type DetailStateProps<T> = {
  query: UseQueryResult<T>;
  icon: ReactNode;
  /** "X غير موجود", shown on 404 with the back link. */
  notFoundTitle: string;
  /** "تعذّر تحميل X", shown on any other error with retry. */
  errorTitle: string;
  back: { href: string; label: string };
  /** Loading placeholder; defaults to a header block and a body block. */
  loading?: ReactNode;
  /** The loaded screen, rendered under the back link. */
  children: (data: T) => ReactNode;
};

/** The page of a detail screen (order, customer, captain, account): loading, 404, error, then content. */
export function DetailState<T>({ query, icon, notFoundTitle, errorTitle, back, loading, children }: DetailStateProps<T>) {
  if (query.isPending) {
    return (
      <PageShell>
        {loading ?? (
          <>
            <Skeleton className="h-36" />
            <Skeleton className="h-64" />
          </>
        )}
      </PageShell>
    );
  }

  if (query.isError) {
    const notFound = toApiError(query.error).status === 404;
    return (
      <PageShell>
        <Card>
          <EmptyState
            icon={icon}
            title={notFound ? notFoundTitle : errorTitle}
            action={
              notFound ? <BackLink {...back} className="self-center" /> : <RetryButton onRetry={query.refetch} />
            }
          />
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <BackLink {...back} />
      {children(query.data)}
    </PageShell>
  );
}
