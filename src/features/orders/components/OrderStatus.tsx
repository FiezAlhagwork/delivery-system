import { StatusBadge } from '@/components/ui/StatusBadge';
import type { OrderAlerts, OrderStatus as Status } from '@/lib/api/types';
import { formatMinutes } from '@/lib/format';

/** The status, plus the server-computed alert (orange waiting / red late) with its minutes. */
export function OrderStatus({ status, alerts }: { status: Status; alerts: OrderAlerts }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <StatusBadge status={status} />
      {alerts.is_late ? (
        <span className="inline-flex items-center gap-1">
          <StatusBadge alert="late" />
          {alerts.late_minutes !== null ? (
            <span className="text-xs font-semibold text-alert-late tabular-nums">{formatMinutes(alerts.late_minutes)}</span>
          ) : null}
        </span>
      ) : alerts.is_waiting_alert ? (
        <span className="inline-flex items-center gap-1">
          <StatusBadge alert="waiting" />
          {alerts.waiting_minutes !== null ? (
            <span className="text-xs font-semibold text-alert-waiting tabular-nums">{formatMinutes(alerts.waiting_minutes)}</span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
