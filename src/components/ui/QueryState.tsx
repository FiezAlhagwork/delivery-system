import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Button } from './Button';
import { EmptyState, Skeleton } from './Card';

export function RetryButton({ onRetry }: { onRetry: () => unknown }) {
  return (
    <Button variant="outline" onClick={() => void onRetry()}>
      إعادة المحاولة
    </Button>
  );
}

/** A column of skeleton rows, the loading look of every list. */
export function SkeletonRows({ rows = 5, className = 'h-10' }: { rows?: number; className?: string }) {
  return (
    <div className="flex flex-col gap-3 p-4">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={className} />
      ))}
    </div>
  );
}

type QueryStateProps<T> = {
  query: UseQueryResult<T>;
  icon: ReactNode;
  /** "تعذّر تحميل ..." */
  errorTitle: string;
  isEmpty?: (data: T) => boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Skeleton rows while loading; ignored when `loading` is given. */
  rows?: number;
  rowClassName?: string;
  loading?: ReactNode;
  /** Renders the loaded data; dimmed while placeholder data from the previous page shows. */
  children: (data: T) => ReactNode;
};

/** Loading, error + retry and empty states of a query, shared by every list and card. */
export function QueryState<T>({
  query,
  icon,
  errorTitle,
  isEmpty,
  emptyTitle = 'لا يوجد بيانات',
  emptyDescription,
  rows,
  rowClassName,
  loading,
  children,
}: QueryStateProps<T>) {
  if (query.isPending) return loading ?? <SkeletonRows rows={rows} className={rowClassName} />;
  if (query.isError) {
    return <EmptyState icon={icon} title={errorTitle} action={<RetryButton onRetry={query.refetch} />} />;
  }
  if (isEmpty?.(query.data)) return <EmptyState icon={icon} title={emptyTitle} description={emptyDescription} />;
  return <div className={cn(query.isPlaceholderData && 'opacity-60')}>{children(query.data)}</div>;
}
