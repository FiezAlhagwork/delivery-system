import { BarChart } from '@/components/ui/charts/BarChart';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import type { Stats } from '@/lib/api/types';
import { formatHour, formatShortWorkDay, formatWorkDay } from '@/lib/format';

/** Orders per work day, stacked by outcome. `open` = the rest of the day's orders (not closed yet). */
export function DailyCard({ daily }: { daily: Stats['daily'] }) {
  const data = daily.map((day) => ({
    label: formatShortWorkDay(day.work_day),
    delivered: day.delivered,
    cancelled: day.cancelled,
    open: Math.max(0, day.orders - day.delivered - day.cancelled),
  }));
  return (
    <Card>
      <CardHeader title="الطلبات يومياً" />
      <CardBody>
        <BarChart
          title={`الطلبات يومياً من ${formatWorkDay(daily[0]?.work_day ?? '')}`}
          data={data}
          stacked
          series={[
            { key: 'delivered', label: 'تم التوصيل', color: 'status-delivered' },
            { key: 'cancelled', label: 'ملغى', color: 'status-cancelled' },
            { key: 'open', label: 'مفتوح', color: 'status-new' },
          ]}
        />
      </CardBody>
    </Card>
  );
}

/** Orders by hour of day (Asia/Damascus), with the busiest hour(s): a tie shows every one of them. */
export function HourlyCard({ hourly }: { hourly: Stats['hourly'] }) {
  const most = Math.max(0, ...hourly.map((slot) => slot.orders));
  const peaks = most > 0 ? hourly.filter((slot) => slot.orders === most) : [];
  return (
    <Card>
      <CardHeader
        title="ساعات الذروة"
        actions={
          peaks.length > 0 ? (
            <span className="text-xs text-muted">
              الأكثر:{' '}
              <span className="font-semibold text-foreground">
                {peaks.map((slot) => formatHour(slot.hour)).join(' و ')}
              </span>
            </span>
          ) : null
        }
      />
      <CardBody>
        <BarChart
          title="الطلبات حسب الساعة"
          data={hourly.map((slot) => ({ label: formatHour(slot.hour), orders: slot.orders }))}
          series={[{ key: 'orders', label: 'الطلبات', color: 'chart-1' }]}
          labelEvery={3}
        />
      </CardBody>
    </Card>
  );
}
