import type { CaptainStatus, OrderStatus } from '@/lib/api/types';
import { cn } from '@/lib/cn';

export type AlertLevel = 'waiting' | 'late';

type Style = { label: string; className: string };

const orderStyle: Record<OrderStatus, Style> = {
  NEW: { label: 'جديد', className: 'bg-status-new-soft text-status-new' },
  CAPTAIN_WITH: { label: 'مع الكابتن', className: 'bg-status-with-captain-soft text-status-with-captain' },
  DELIVERED: { label: 'تم التسليم', className: 'bg-status-delivered-soft text-status-delivered' },
  CANCELLED: { label: 'ملغى', className: 'bg-status-cancelled-soft text-status-cancelled' },
};

/** Order status names, for filters and tabs (same labels as the badge). */
export const ORDER_STATUS_LABELS = Object.fromEntries(
  Object.entries(orderStyle).map(([status, style]) => [status, style.label]),
) as Record<OrderStatus, string>;

const captainStyle: Record<CaptainStatus, Style> = {
  available: { label: 'متاح', className: 'bg-captain-available-soft text-captain-available' },
  busy: { label: 'مشغول', className: 'bg-captain-busy-soft text-captain-busy' },
  full: { label: 'ممتلئ', className: 'bg-captain-full-soft text-captain-full' },
  absent: { label: 'غائب', className: 'bg-captain-absent-soft text-captain-absent' },
  inactive: { label: 'موقوف', className: 'bg-captain-inactive-soft text-captain-inactive' },
};

const alertStyle: Record<AlertLevel, Style> = {
  waiting: { label: 'بالانتظار', className: 'bg-alert-waiting-soft text-alert-waiting' },
  late: { label: 'متأخر', className: 'bg-alert-late-soft text-alert-late' },
};

const pill = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap';

type StatusBadgeProps =
  | { status: OrderStatus; className?: string }
  | { captain: CaptainStatus; className?: string }
  | { alert: AlertLevel; className?: string };

/** The only place that colors an order status, a captain status or an alert level. */
export function StatusBadge(props: StatusBadgeProps) {
  const style =
    'status' in props
      ? orderStyle[props.status]
      : 'captain' in props
        ? captainStyle[props.captain]
        : alertStyle[props.alert];
  return (
    <span className={cn(pill, style.className, props.className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {style.label}
    </span>
  );
}
