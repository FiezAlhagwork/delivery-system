'use client';

import {
  CalendarDays,
  ClipboardList,
  Clock,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  StickyNote,
  Truck,
  User,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DetailState } from '@/components/layout/DetailState';
import { Badge } from '@/components/ui/Badge';
import { Card, CardBody, CardHeader, Skeleton } from '@/components/ui/Card';
import type { OrderDetail } from '@/lib/api/types';
import { formatDate, formatDateTime, formatMoney, formatOldCurrency, formatPercent, formatTime } from '@/lib/format';
import { OrderActions } from '../components/OrderActions';
import { InvoiceActions } from '../invoice/InvoiceActions';
import { OrderStatus } from '../components/OrderStatus';
import { useOrder } from '../hooks';
import { DELIVERY_METHOD_LABELS, HISTORY_EVENT_LABELS, PRINT_TYPE_LABELS } from '../labels';

export function OrderDetailScreen({ id }: { id: number }) {
  return (
    <DetailState
      query={useOrder(id)}
      icon={<ClipboardList />}
      notFoundTitle="الطلب غير موجود"
      errorTitle="تعذّر تحميل الطلب"
      back={{ href: '/orders', label: 'كل الطلبات' }}
      loading={
        <>
          <Skeleton className="h-28" />
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-72 lg:col-span-2" />
            <Skeleton className="h-72" />
          </div>
        </>
      }
    >
      {(order) => (
        <>
          <HeaderCard order={order} />
          <div className="grid items-start gap-6 lg:grid-cols-3">
            <div className="flex flex-col gap-6 lg:col-span-2">
              <BodyCard order={order} />
              <HistoryCard order={order} />
            </div>
            <div className="flex flex-col gap-6">
              <CustomerCard order={order} />
              <CaptainCard order={order} />
              <MoneyCard order={order} />
              <PrintsCard order={order} />
            </div>
          </div>
        </>
      )}
    </DetailState>
  );
}

function HeaderCard({ order }: { order: OrderDetail }) {
  return (
    <Card>
      <CardBody className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-14 min-w-14 items-center justify-center rounded-xl bg-secondary px-3 text-xl font-bold text-primary tabular-nums">
              #{order.number}
            </span>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatus status={order.status} alerts={order.alerts} />
                {order.is_locked ? (
                  <Badge tone="dark">
                    <Lock className="me-1 size-3" aria-hidden />
                    مقفل بدفعة
                  </Badge>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Chip icon={<CalendarDays />} label="التاريخ">
                  {formatDate(order.created_at)}
                </Chip>
                <Chip icon={<Clock />} label="الوقت">
                  {formatTime(order.created_at)}
                </Chip>
                {order.created_by?.name ? (
                  <Chip icon={<User />} label="أنشأه">
                    {order.created_by.name}
                  </Chip>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <OrderActions order={order} />
          <InvoiceActions order={order} />
        </div>
      </CardBody>
    </Card>
  );
}

function BodyCard({ order }: { order: OrderDetail }) {
  return (
    <Card>
      <CardHeader title="الطلب" />
      <CardBody className="flex flex-col gap-4">
        <p className="text-base leading-loose whitespace-pre-line text-foreground">{order.body}</p>
        {order.notes ? (
          <p className="flex items-start gap-2 rounded-lg bg-primary-soft px-3 py-2.5 text-sm text-foreground">
            <StickyNote className="mt-0.5 size-4 shrink-0" aria-hidden />
            {order.notes}
          </p>
        ) : null}
        {order.status === 'CANCELLED' && order.cancel_reason ? (
          <p className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
            سبب الإلغاء: {order.cancel_reason.text}
            {order.cancel_note ? ` · ${order.cancel_note}` : ''}
          </p>
        ) : null}
      </CardBody>
    </Card>
  );
}

function CustomerCard({ order }: { order: OrderDetail }) {
  return (
    <Card>
      <CardHeader title="الزبون" />
      <CardBody className="flex flex-col gap-3 text-sm">
        <Line icon={<User />}>
          <Link href={`/customers/${order.customer_id}`} className="font-semibold underline-offset-4 hover:underline">
            {order.customer_name}
          </Link>
        </Line>
        <Line icon={<Phone />}>
          <span className="tabular-nums">{order.customer_mobile}</span>
        </Line>
        <Line icon={<MapPin />}>
          {order.area ? <Badge className="me-2">{order.area.name}</Badge> : null}
          {order.address_text}
        </Line>
      </CardBody>
    </Card>
  );
}

function CaptainCard({ order }: { order: OrderDetail }) {
  return (
    <Card>
      <CardHeader title="الكابتن" />
      <CardBody className="flex flex-col gap-3 text-sm">
        {order.captain ? (
          <>
            <Line icon={<Truck />}>
              <Link href={`/captains/${order.captain.id}`} className="font-semibold underline-offset-4 hover:underline">
                {order.captain.name}
              </Link>
            </Line>
            <Line icon={<Phone />}>
              <span className="tabular-nums">{order.captain.mobile}</span>
            </Line>
            {order.assigned_at ? <Line icon={<ClipboardList />}>أُسند {formatDateTime(order.assigned_at)}</Line> : null}
          </>
        ) : (
          <p className="text-muted">بلا كابتن، بقائمة الانتظار.</p>
        )}
        <Line icon={order.delivery_method === 'print' ? <Printer /> : <MessageCircle />}>
          الفاتورة: {DELIVERY_METHOD_LABELS[order.delivery_method]}
        </Line>
      </CardBody>
    </Card>
  );
}

function MoneyCard({ order }: { order: OrderDetail }) {
  return (
    <Card>
      <CardHeader title="المبلغ" />
      <CardBody className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm text-muted">الأجرة</span>
          <span className="flex items-center gap-2">
            {order.fee_modified ? <Badge tone="info">معدّلة</Badge> : null}
            <span className="text-lg font-bold tabular-nums">{formatMoney(order.fee)}</span>
          </span>
        </div>
        <p className="text-end text-xs text-muted tabular-nums">بالقديمة {formatOldCurrency(order.fee)}</p>
        {order.discount > 0 ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-muted">
                الخصم{order.discount_percent !== null ? ` (${formatPercent(order.discount_percent)})` : ''}
              </span>
              <span className="font-semibold tabular-nums">- {formatMoney(order.discount)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">المطلوب</span>
              <span className="text-lg font-bold tabular-nums">{formatMoney(order.amount_due)}</span>
            </div>
          </>
        ) : null}
        {order.office_share !== undefined ? (
          <div className="flex items-baseline justify-between gap-2 border-t border-border pt-3">
            <span className="text-sm text-muted">حصة المكتب</span>
            <span className="flex items-center gap-2">
              {order.share_modified ? <Badge tone="info">معدّلة</Badge> : null}
              <span className="font-bold tabular-nums">{formatMoney(order.office_share)}</span>
            </span>
          </div>
        ) : null}
        {order.office_share !== undefined && !order.share_modified && typeof order.share_percent === 'number' ? (
          <p className="text-end text-xs text-muted">{formatPercent(order.share_percent)} من المطلوب</p>
        ) : null}
      </CardBody>
    </Card>
  );
}

function HistoryCard({ order }: { order: OrderDetail }) {
  return (
    <Card>
      <CardHeader title="سجل الحالات" />
      <CardBody>
        <ol className="relative flex flex-col gap-5 border-s-2 border-border ps-5">
          {order.status_history.map((item, i) => (
            <li key={i} className="relative">
              <span
                aria-hidden
                className="absolute -start-[1.6rem] top-1 size-3 rounded-full border-2 border-surface bg-primary ring-2 ring-border"
              />
              <p className="text-sm font-semibold text-foreground">
                {HISTORY_EVENT_LABELS[item.event]}
                {item.captain ? <span className="font-normal text-muted"> · {item.captain.name}</span> : null}
              </p>
              <p className="text-xs text-muted">
                {formatDateTime(item.at)}
                {` · ${item.user.name ?? '—'}`}
              </p>
            </li>
          ))}
        </ol>
      </CardBody>
    </Card>
  );
}

function PrintsCard({ order }: { order: OrderDetail }) {
  if (order.prints.length === 0) return null;
  return (
    <Card>
      <CardHeader title="سجل الطباعة" />
      <ul className="divide-y divide-border text-sm">
        {order.prints.map((print) => (
          <li key={print.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="flex items-center gap-2">
              {PRINT_TYPE_LABELS[print.type]}
              {print.is_duplicate ? <Badge>نسخة مكررة</Badge> : null}
            </span>
            <span className="text-xs text-muted">
              {print.user.name ?? '—'} · {formatDateTime(print.printed_at)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Line({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <p className="flex items-start gap-2.5 text-foreground">
      <span className="mt-0.5 shrink-0 text-muted [&_svg]:size-4">{icon}</span>
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/** A labelled fact in the order header (date, time, creator): large enough to read at a glance. */
function Chip({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg bg-surface-muted px-3 py-1.5">
      <span className="text-muted [&_svg]:size-4" aria-hidden>
        {icon}
      </span>
      <span className="sr-only">{label}: </span>
      <span className="font-semibold text-foreground tabular-nums">{children}</span>
    </span>
  );
}
