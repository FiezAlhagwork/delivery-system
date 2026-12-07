'use client';

import { ClipboardList, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { ListPagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { ORDER_STATUS_LABELS } from '@/components/ui/StatusBadge';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { TabBar, type TabOption } from '@/components/ui/Tabs';
import { WorkDayRangeFields } from '@/components/ui/WorkDayRangeFields';
import { useCaptains } from '@/features/captains/hooks';
import type { OrderStatus as Status } from '@/lib/api/types';
import { Can } from '@/lib/auth/Can';
import { formatDateTime, formatMoney } from '@/lib/format';
import { useUrlParams } from '@/lib/use-url-params';
import { OrderStatus } from '../components/OrderStatus';
import { useOrders } from '../hooks';
import type { OrderListParams, OrderModified } from '../keys';
import { MODIFIED_LABELS } from '../labels';

const ALL = 'all';
const STATUSES = Object.keys(ORDER_STATUS_LABELS) as Status[];

const STATUS_TABS: TabOption<Status | typeof ALL>[] = [
  { value: ALL, label: 'الكل' },
  ...STATUSES.map((s) => ({ value: s, label: ORDER_STATUS_LABELS[s] })),
];

export function OrdersScreen() {
  const url = useUrlParams();
  const router = useRouter();
  const captains = useCaptains({ q: '', includeInactive: false });

  const status = STATUSES.find((s) => s === url.get('status')) ?? null;
  const params: OrderListParams = {
    page: url.getPage(),
    statuses: status ? [status] : [],
    number: url.getInt('number'),
    captainId: url.getInt('captain'),
    customerId: null,
    from: url.get('from') || null,
    to: url.get('to') || null,
    modified: (['fee', 'share', 'any'] as const).find((m) => m === url.get('modified')) ?? null,
  };
  const orders = useOrders(params);
  const filter = url.setFilter;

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
        <TabBar
          label="حالة الطلب"
          options={STATUS_TABS}
          value={status ?? ALL}
          onChange={(value) => filter({ status: value === ALL ? null : value })}
        />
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
        <WorkDayRangeFields from={url.get('from')} to={url.get('to')} onChange={filter} />
        <Field label="التعديل">
          <Select
            options={modifiedOptions}
            value={url.get('modified') || ALL}
            onChange={(value) => filter({ modified: value === ALL ? null : value })}
          />
        </Field>
      </Card>

      <Card>
        <QueryState
          query={orders}
          icon={<ClipboardList />}
          errorTitle="تعذّر تحميل الطلبات"
          isEmpty={(list) => list.data.length === 0}
          emptyTitle="لا يوجد طلبات مطابقة"
          rows={8}
          rowClassName="h-12"
        >
          {(list) => (
            <>
              <Table>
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
                  {list.data.map((order) => (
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
              <ListPagination meta={list.meta} disabled={orders.isPlaceholderData} onPageChange={url.setPage} />
            </>
          )}
        </QueryState>
      </Card>
    </PageShell>
  );
}
