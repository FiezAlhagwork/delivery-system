import type { UseQueryResult } from '@tanstack/react-query';
import { FileBarChart } from 'lucide-react';
import type { ReactNode } from 'react';
import { QueryState } from '@/components/ui/QueryState';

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
  return (
    <QueryState
      query={query}
      icon={<FileBarChart />}
      errorTitle="تعذّر تحميل التقرير"
      isEmpty={isEmpty}
      emptyTitle="لا يوجد بيانات في هذه الفترة"
    >
      {children}
    </QueryState>
  );
}
