import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import type { StatsOrders } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatMinutes, formatMoney, formatPercent } from '@/lib/format';
import { percentChange } from '../period';

type Kpi = {
  label: string;
  value: string;
  /** Change vs the previous period; null when there is nothing to compare with. */
  change: number | null;
  /** "%" for a relative change, "نقطة" for a difference of two percentages. */
  unit: '%' | 'نقطة';
  /** Up is bad (cancel rate, waiting and delivery times). */
  upIsBad?: boolean;
  note?: string;
};

function kpis(now: StatsOrders, before: StatsOrders): Kpi[] {
  const rel = (key: keyof StatsOrders) => percentChange(now[key], before[key]);
  return [
    { label: 'الطلبات', value: formatMoney(now.total), change: rel('total'), unit: '%', note: `مفتوحة الآن من الفترة: ${formatMoney(now.open)}` },
    { label: 'المسلّمة', value: formatMoney(now.delivered), change: rel('delivered'), unit: '%' },
    {
      label: 'نسبة الإلغاء',
      value: formatPercent(now.cancel_rate),
      change: before.total === 0 ? null : now.cancel_rate - before.cancel_rate,
      unit: 'نقطة',
      upIsBad: true,
      note: `${formatMoney(now.cancelled)} ملغى`,
    },
    { label: 'مجموع الأجور', value: formatMoney(now.fees_total), change: rel('fees_total'), unit: '%', note: `قبل الخصم · الخصم ${formatMoney(now.discount_total)}` },
    { label: 'حصة المكتب', value: formatMoney(now.office_share_total), change: rel('office_share_total'), unit: '%' },
    { label: 'متوسط الأجرة', value: formatMoney(now.avg_fee), change: rel('avg_fee'), unit: '%' },
    { label: 'متوسط الانتظار', value: formatMinutes(now.avg_wait_minutes), change: rel('avg_wait_minutes'), unit: '%', upIsBad: true, note: 'من الإنشاء حتى الإسناد' },
    { label: 'متوسط التوصيل', value: formatMinutes(now.avg_delivery_minutes), change: rel('avg_delivery_minutes'), unit: '%', upIsBad: true, note: 'من الإسناد حتى التسليم' },
  ];
}

/** The period's main numbers, each with its change against the previous period. */
export function KpiGrid({ orders }: { orders: StatsOrders & { previous: StatsOrders } }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {kpis(orders, orders.previous).map((kpi) => (
        <div key={kpi.label} className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 shadow-card">
          <span className="text-xs font-semibold text-muted">{kpi.label}</span>
          <span className="text-2xl font-bold text-foreground tabular-nums">{kpi.value}</span>
          <Change kpi={kpi} />
          {kpi.note ? <span className="text-xs text-muted">{kpi.note}</span> : null}
        </div>
      ))}
    </div>
  );
}

function Change({ kpi }: { kpi: Kpi }) {
  if (kpi.change === null) {
    return <span className="text-xs text-muted">— لا يوجد ما يُقارن به</span>;
  }
  const { change } = kpi;
  const good = change === 0 ? null : (change > 0) !== Boolean(kpi.upIsBad);
  const Icon = change > 0 ? ArrowUp : change < 0 ? ArrowDown : Minus;
  const amount = kpi.unit === '%' ? formatPercent(Math.abs(change)) : `${Math.abs(change)} نقطة`;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-semibold tabular-nums',
        good === null ? 'text-muted' : good ? 'text-success' : 'text-danger',
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {change === 0 ? 'بلا تغيير' : amount}
      <span className="font-normal text-muted">عن الفترة السابقة</span>
    </span>
  );
}
