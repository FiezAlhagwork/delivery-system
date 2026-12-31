import Link from 'next/link';
import { Table, TBody, TD, TFoot, TH, THead, TR } from '@/components/ui/Table';
import type { OrdersReport } from '@/lib/api/types';
import { formatMoney } from '@/lib/format';

/** Delivered orders per captain, with the server's totals. */
export function OrdersReportTable({ report }: { report: OrdersReport }) {
  return (
    <Table>
      <THead>
        <tr>
          <TH>الكابتن</TH>
          <TH>الطلبات المسلّمة</TH>
          <TH>مجموع الأجور</TH>
          <TH>الخصم</TH>
          <TH>حصة المكتب</TH>
        </tr>
      </THead>
      <TBody>
        {report.rows.map((row) => (
          <TR key={row.captain.id}>
            <TD label="الكابتن">
              <Link href={`/captains/${row.captain.id}`} className="font-semibold hover:underline">
                {row.captain.name}
              </Link>
            </TD>
            <TD label="الطلبات المسلّمة" className="tabular-nums">{row.orders_count}</TD>
            <TD label="مجموع الأجور" className="tabular-nums">{formatMoney(row.fees_total)}</TD>
            <TD label="الخصم" className="tabular-nums">{formatMoney(row.discount_total)}</TD>
            <TD label="حصة المكتب" className="tabular-nums">{formatMoney(row.office_share_total)}</TD>
          </TR>
        ))}
      </TBody>
      <TFoot>
        <TR>
          <TD className="@max-4xl:justify-start">المجموع</TD>
          <TD label="الطلبات المسلّمة" className="tabular-nums">{report.totals.orders_count}</TD>
          <TD label="مجموع الأجور" className="tabular-nums">{formatMoney(report.totals.fees_total)}</TD>
          <TD label="الخصم" className="tabular-nums">{formatMoney(report.totals.discount_total)}</TD>
          <TD label="حصة المكتب" className="tabular-nums">{formatMoney(report.totals.office_share_total)}</TD>
        </TR>
      </TFoot>
    </Table>
  );
}
