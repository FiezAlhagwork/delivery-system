import { MapPinned } from 'lucide-react';
import { Card, CardBody, CardHeader, EmptyState } from '@/components/ui/Card';
import { sliceDotClass } from '@/components/ui/charts/colors';
import { DonutChart } from '@/components/ui/charts/lazy';
import type { Stats } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatMoney, formatPercent } from '@/lib/format';

const NO_AREA = 'بلا منطقة';

/** Non-cancelled orders by the area saved on each order; orders without one are a single row. */
export function AreasShareCard({ areas }: { areas: Stats['areas'] }) {
  return (
    <Card>
      <CardHeader title="الطلبات حسب المنطقة" />
      {areas.length === 0 ? (
        <EmptyState icon={<MapPinned />} title="لا يوجد بيانات" />
      ) : (
        <CardBody className="grid items-center gap-4 sm:grid-cols-2">
          <DonutChart
            title="نسب المناطق"
            data={areas.map((row) => ({ label: row.area?.name ?? NO_AREA, value: row.orders }))}
          />
          <ul className="flex flex-col gap-2 text-sm">
            {areas.map((row, index) => (
              <li key={row.area?.id ?? 'none'} className="flex items-center gap-2">
                <span aria-hidden className={cn('size-2.5 shrink-0 rounded-full', sliceDotClass(index))} />
                <span className={cn('flex-1 truncate', !row.area && 'text-muted')}>{row.area?.name ?? NO_AREA}</span>
                <span className="tabular-nums text-muted">{formatMoney(row.orders)}</span>
                <span className="w-12 text-end font-semibold tabular-nums">{formatPercent(row.share)}</span>
              </li>
            ))}
          </ul>
        </CardBody>
      )}
    </Card>
  );
}
