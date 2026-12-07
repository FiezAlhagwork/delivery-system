'use client';

import { ClipboardList } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Card, CardHeader, EmptyState, Skeleton } from '@/components/ui/Card';
import { Pagination } from '@/components/ui/Pagination';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { formatDateTime, formatMoney } from '@/lib/format';
import { useOrders } from '../hooks';
import { OrderStatus } from './OrderStatus';

/** A customer's orders, newest first (GET /orders?customer_id). Shown on the customer profile. */
export function CustomerOrdersCard({ customerId }: { customerId: number }) {
  const [page, setPage] = useState(1);
  const orders = useOrders({
    page,
    statuses: [],
    number: null,
    captainId: null,
    customerId,
    from: null,
    to: null,
    modified: null,
    perPage: 10,
  });

  return (
    <Card>
      <CardHeader title="طلبات الزبون" />
      {orders.isPending ? (
        <div className="flex flex-col gap-2 p-4">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : orders.isError || orders.data.data.length === 0 ? (
        <EmptyState icon={<ClipboardList />} title={orders.isError ? 'تعذّر تحميل الطلبات' : 'لا يوجد طلبات بعد'} />
      ) : (
        <>
          <Table className={orders.isPlaceholderData ? 'opacity-60' : undefined}>
            <THead>
              <tr>
                <TH>الرقم</TH>
                <TH>العنوان</TH>
                <TH>الكابتن</TH>
                <TH>الأجرة</TH>
                <TH>الحالة</TH>
                <TH>الوقت</TH>
              </tr>
            </THead>
            <TBody>
              {orders.data.data.map((order) => (
                <TR key={order.id}>
                  <TD label="الرقم">
                    <Link href={`/orders/${order.id}`} className="font-bold tabular-nums underline-offset-4 hover:underline">
                      #{order.number}
                    </Link>
                  </TD>
                  <TD label="العنوان" className="max-w-56">
                    <span className="line-clamp-1">{order.address_text}</span>
                  </TD>
                  <TD label="الكابتن">{order.captain?.name ?? '—'}</TD>
                  <TD label="الأجرة" className="tabular-nums">
                    {formatMoney(order.fee)}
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
            onPageChange={setPage}
          />
        </>
      )}
    </Card>
  );
}
