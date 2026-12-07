'use client';

import { ClipboardList, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { DatePicker } from '@/components/ui/DatePicker';
import { Field } from '@/components/ui/Field';
import { Pagination } from '@/components/ui/Pagination';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { ORDER_STATUS_LABELS } from '@/components/ui/StatusBadge';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { useCaptains } from '@/features/captains/hooks';
import type { OrderStatus as Status } from '@/lib/api/types';
import { Can } from '@/lib/auth/Can';
import { cn } from '@/lib/cn';
import { formatDateTime, formatMoney } from '@/lib/format';
import { useUrlParams } from '@/lib/use-url-params';
import { OrderStatus } from '../components/OrderStatus';
import { useOrders } from '../hooks';
import type { OrderListParams, OrderModified } from '../keys';
import { MODIFIED_LABELS } from '../labels';

const ALL = 'all';
const STATUSES = Object.keys(ORDER_STATUS_LABELS) as Status[];

const toInt = (value: string) => {
  const n = Number(value);
  return value && Number.isInteger(n) && n > 0 ? n : null;
};

export function OrdersScreen() {
  const url = useUrlParams();
  const router = useRouter();
  const captains = useCaptains({ q: '', includeInactive: false });

  const status = url.get('status') as Status | '';
  const params: OrderListParams = {
    page: url.getPage(),
    statuses: STATUSES.includes(status as Status) ? [status as Status] : [],
    number: toInt(url.get('number')),
    captainId: toInt(url.get('captain')),
    customerId: null,
    from: url.get('from') || null,
    to: url.get('to') || null,
    modified: (['fee', 'share', 'any'] as const).find((m) => m === url.get('modified')) ?? null,
  };
  const orders = useOrders(params);

  /** Any filter change starts again from page 1. */
  const filter = (updates: Record<string, string | null>) => url.set({ ...updates, page: null });

  const captainOptions = [
    { value: ALL, label: 'كل الكباتن' },
    ...(captains.data ?? []).map((c) => ({ value: String(c.id), label: c.name })),
  ];
  const modifiedOptions = [
    { value: ALL, label: 'الكل' },
    ...(Object.keys(MODIFIED_LABELS) as OrderModified[]).map((m) => ({ value: m, label: MODIFIED_LABELS[m] })),
  ];

  return (
    <PageShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="حالة الطلب" className="flex flex-wrap gap-1 rounded-lg bg-surface-muted p-1">
          {[{ value: '', label: 'الكل' }, ...STATUSES.map((s) => ({ value: s, label: ORDER_STATUS_LABELS[s] }))].map(
            (tab) => (
              <button
                key={tab.value || ALL}
                type="button"
                role="tab"
                aria-selected={status === tab.value}
                onClick={() => filter({ status: tab.value || null })}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-semibold transition-colors',
                  status === tab.value
                    ? 'bg-secondary text-secondary-foreground shadow-card'
                    : 'text-muted hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            ),
          )}
        </div>
        <Can permission="orders.manage">
          <Button nativeButton={false} render={<Link href="/orders/new" />}>
            <Plus className="size-4" aria-hidden />
            طلب جديد
          </Button>
        </Can>
      </div>

      <Card className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="رقم الطلب">
          <SearchInput
            value={url.get('number')}
            onSearch={(value) => filter({ number: value.replace(/\D/g, '') || null })}
            placeholder="مثال: 1024"
          />
        </Field>
        <Field label="الكابتن">
          <Select
            options={captainOptions}
            value={url.get('captain') || ALL}
            onChange={(value) => filter({ captain: value === ALL ? null : value })}
          />
        </Field>
        <Field label="من يوم عمل">
          <DatePicker value={url.get('from')} onChange={(value) => filter({ from: value })} />
        </Field>
        <Field label="إلى يوم عمل">
          <DatePicker value={url.get('to')} onChange={(value) => filter({ to: value })} />
        </Field>
        <Field label="التعديل">
          <Select
            options={modifiedOptions}
            value={url.get('modified') || ALL}
            onChange={(value) => filter({ modified: value === ALL ? null : value })}
          />
        </Field>
      </Card>

      <Card>
        {orders.isPending ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : orders.isError ? (
          <EmptyState
            icon={<ClipboardList />}
            title="تعذّر تحميل الطلبات"
            action={
              <Button variant="outline" onClick={() => void orders.refetch()}>
                إعادة المحاولة
              </Button>
            }
          />
        ) : orders.data.data.length === 0 ? (
          <EmptyState icon={<ClipboardList />} title="لا يوجد طلبات مطابقة" />
        ) : (
          <>
            <Table className={orders.isPlaceholderData ? 'opacity-60' : undefined}>
              <THead>
                <tr>
                  <TH>الرقم</TH>
                  <TH>الزبون</TH>
                  <TH>العنوان</TH>
                  <TH>الكابتن</TH>
                  <TH>الأجرة</TH>
                  <TH>الحالة</TH>
                  <TH>الوقت</TH>
                </tr>
              </THead>
              <TBody>
                {orders.data.data.map((order) => (
                  <TR
                    key={order.id}
                    className="cursor-pointer"
                    onClick={() => router.push(`/orders/${order.id}`)}
                  >
                    <TD label="الرقم">
                      <Link
                        href={`/orders/${order.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-bold tabular-nums underline-offset-4 hover:underline"
                      >
                        #{order.number}
                      </Link>
                    </TD>
                    <TD label="الزبون">
                      <span className="flex flex-col">
                        <span className="font-semibold whitespace-nowrap">{order.customer_name}</span>
                        <span className="text-xs text-muted tabular-nums">{order.customer_mobile}</span>
                      </span>
                    </TD>
                    <TD label="العنوان" className="max-w-56">
                      <span className="line-clamp-2">{order.address_text}</span>
                    </TD>
                    <TD label="الكابتن" className="whitespace-nowrap">
                      {order.captain ? order.captain.name : <span className="text-muted">—</span>}
                    </TD>
                    <TD label="الأجرة" className="whitespace-nowrap tabular-nums">
                      {formatMoney(order.fee)}
                      {order.fee_modified ? (
                        <Badge tone="info" className="ms-1.5">
                          معدّلة
                        </Badge>
                      ) : null}
                    </TD>
                    <TD label="الحالة">
                      <OrderStatus status={order.status} alerts={order.alerts} />
                    </TD>
                    <TD label="الوقت" className="whitespace-nowrap text-muted tabular-nums">
                      {formatDateTime(order.created_at)}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination
              className="border-t border-border"
              page={orders.data.meta.current_page}
              lastPage={orders.data.meta.last_page}
              perPage={orders.data.meta.per_page}
              total={orders.data.meta.total}
              disabled={orders.isPlaceholderData}
              onPageChange={(next) => url.set({ page: next > 1 ? next : null })}
            />
          </>
        )}
      </Card>
    </PageShell>
  );
}
