import { Inbox } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, EmptyState } from '@/components/ui/Card';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { OrderStatus } from '@/features/orders/components/OrderStatus';
import { type AlertClock, liveAlerts } from '@/features/orders/live-alerts';
import type { OrderListItem } from '@/lib/api/types';
import { formatMoney, formatTime } from '@/lib/format';

/**
 * Orders waiting for a captain, oldest first (server order). List items carry no `actions`, so a
 * row opens the order, where the assign button comes from the server's `actions`.
 */
export function QueueCard({ queue, clock }: { queue: OrderListItem[]; clock: AlertClock }) {
  const { now, limits } = clock;

  return (
    <Card>
      <CardHeader title="قائمة الانتظار" actions={<Badge tone="brand">{queue.length}</Badge>} />
      {queue.length === 0 ? (
        <EmptyState icon={<Inbox />} title="لا يوجد طلبات بالانتظار" />
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>الرقم</TH>
              <TH>الزبون</TH>
              <TH>العنوان</TH>
              <TH>الأجرة</TH>
              <TH>الوقت</TH>
              <TH>الحالة</TH>
            </tr>
          </THead>
          <TBody>
            {queue.map((order) => (
              <TR key={order.id} href={`/orders/${order.id}`}>
                <TD label="الرقم">
                  <Link href={`/orders/${order.id}`} className="font-bold text-foreground tabular-nums hover:underline">
                    {order.number}
                  </Link>
                </TD>
                <TD label="الزبون">
                  <span className="flex flex-col">
                    <span>{order.customer_name}</span>
                    <span className="text-xs text-muted tabular-nums">{order.customer_mobile}</span>
                  </span>
                </TD>
                <TD label="العنوان" className="max-w-64 truncate">
                  {order.address_text}
                </TD>
                <TD label="الأجرة" className="tabular-nums">
                  {formatMoney(order.fee)}
                </TD>
                <TD label="الوقت" className="tabular-nums">
                  {formatTime(order.created_at)}
                </TD>
                <TD label="الحالة">
                  <OrderStatus status={order.status} alerts={liveAlerts(order, now, limits)} />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}
