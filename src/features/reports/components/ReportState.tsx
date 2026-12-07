import type { UseQueryResult } from '@tanstack/react-query';
import { FileBarChart } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

/** Loading, error and empty states shared by every report; `children` renders the loaded data. */
export function ReportState<T>({
  query,
  isEmpty,
  children,
}: {
  query: UseQueryResult<T>;
  isEmpty: (data: T) => boolean;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) {
    return (
      <div className="flex flex-col gap-3 p-4">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    );
  }
  if (query.isError) {
    return (
      <EmptyState
        icon={<FileBarChart />}
        title="تعذّر تحميل التقرير"
        action={
          <Button variant="outline" onClick={() => void query.refetch()}>
            إعادة المحاولة
          </Button>
        }
      />
    );
  }
  if (isEmpty(query.data)) return <EmptyState icon={<FileBarChart />} title="لا يوجد بيانات في هذه الفترة" />;
  return <div className={cn(query.isPlaceholderData && 'opacity-60')}>{children(query.data)}</div>;
}
