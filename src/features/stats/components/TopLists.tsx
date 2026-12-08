import { Trophy } from 'lucide-react';
import Link from 'next/link';
import { Card, CardHeader, EmptyState } from '@/components/ui/Card';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import type { Stats } from '@/lib/api/types';
import { formatMinutes, formatMoney } from '@/lib/format';

/** The 10 customers with the most non-cancelled orders in the period. */
export function TopCustomersCard({ customers }: { customers: Stats['top_customers'] }) {
  return (
    <Card>
      <CardHeader title="أكثر الزبائن طلباً" />
      {customers.length === 0 ? (
        <EmptyState icon={<Trophy />} title="لا يوجد بيانات" />
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>الزبون</TH>
              <TH>الطلبات</TH>
              <TH>الأجور</TH>
            </tr>
          </THead>
          <TBody>
            {customers.map((row) => (
              <TR key={row.customer.id}>
                <TD label="الزبون">
                  <span className="flex flex-col">
                    <Link href={`/customers/${row.customer.id}`} className="font-semibold hover:underline">
                      {row.customer.name}
                    </Link>
                    <span className="text-xs text-muted tabular-nums">{row.customer.mobile}</span>
                  </span>
                </TD>
                <TD label="الطلبات" className="tabular-nums">{formatMoney(row.orders)}</TD>
                <TD label="الأجور" className="tabular-nums">{formatMoney(row.fees_total)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}

/** The 10 captains with the most deliveries in the period. */
export function TopCaptainsCard({ captains }: { captains: Stats['captains']['top'] }) {
  return (
    <Card>
      <CardHeader title="أكثر الكباتن توصيلاً" />
      {captains.length === 0 ? (
        <EmptyState icon={<Trophy />} title="لا يوجد بيانات" />
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>الكابتن</TH>
              <TH>المسلّمة</TH>
              <TH>الأجور</TH>
              <TH>متوسط التوصيل</TH>
            </tr>
          </THead>
          <TBody>
            {captains.map((row) => (
              <TR key={row.captain.id}>
                <TD label="الكابتن">
                  <Link href={`/captains/${row.captain.id}`} className="font-semibold hover:underline">
                    {row.captain.name}
                  </Link>
                </TD>
                <TD label="المسلّمة" className="tabular-nums">{formatMoney(row.delivered)}</TD>
                <TD label="الأجور" className="tabular-nums">{formatMoney(row.fees_total)}</TD>
                <TD label="متوسط التوصيل" className="tabular-nums">{formatMinutes(row.avg_delivery_minutes)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}
