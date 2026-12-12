'use client';

import { ClipboardList } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Card, CardHeader } from '@/components/ui/Card';
import { ListPagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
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
      <QueryState
        query={orders}
        icon={<ClipboardList />}
        errorTitle="تعذّر تحميل الطلبات"
        isEmpty={(list) => list.data.length === 0}
        emptyTitle="لا يوجد طلبات بعد"
        rows={3}
      >
        {(list) => (
          <>
            <Table>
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
                {list.data.map((order) => (
                  <TR key={order.id} href={`/orders/${order.id}`}>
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
            <ListPagination meta={list.meta} disabled={orders.isPlaceholderData} onPageChange={setPage} />
          </>
        )}
      </QueryState>
    </Card>
  );
}
