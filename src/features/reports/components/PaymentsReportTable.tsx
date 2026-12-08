import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Table, TBody, TD, TFoot, TH, THead, TR } from '@/components/ui/Table';
import type { PaymentsReport } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatDateTime, formatMoney } from '@/lib/format';

/** Payments received in the period, newest first. Cancelled ones are struck through and left out of the total. */
export function PaymentsReportTable({ report }: { report: PaymentsReport }) {
  return (
    <Table>
      <THead>
        <tr>
          <TH>الكابتن</TH>
          <TH>المبلغ</TH>
          <TH>التاريخ</TH>
          <TH>المستلم</TH>
          <TH>الطلبات المقفلة</TH>
          <TH>ملاحظة</TH>
        </tr>
      </THead>
      <TBody>
        {report.rows.map((payment) => (
          <TR key={payment.id} className={payment.is_cancelled ? 'text-muted' : undefined}>
            <TD label="الكابتن">
              <Link href={`/accounting/${payment.captain.id}`} className="font-semibold hover:underline">
                {payment.captain.name}
              </Link>
            </TD>
            <TD label="المبلغ">
              <span className="flex flex-wrap items-center gap-2">
                <span className={cn('font-bold tabular-nums', payment.is_cancelled && 'line-through')}>
                  {formatMoney(payment.amount)}
                </span>
                {payment.is_cancelled ? <Badge tone="danger">ملغاة</Badge> : null}
              </span>
            </TD>
            <TD label="التاريخ" className="whitespace-nowrap tabular-nums">{formatDateTime(payment.paid_at)}</TD>
            <TD label="المستلم">{payment.received_by.name ?? '—'}</TD>
            <TD label="الطلبات المقفلة" className="tabular-nums">{payment.locked_orders_count}</TD>
            <TD label="ملاحظة">
              <span className="flex flex-col gap-0.5">
                {payment.note ? <span>{payment.note}</span> : payment.is_cancelled ? null : '—'}
                {payment.is_cancelled && payment.cancel_reason ? (
                  <span className="text-xs text-danger">سبب الإلغاء: {payment.cancel_reason}</span>
                ) : null}
              </span>
            </TD>
          </TR>
        ))}
      </TBody>
      <TFoot>
        <TR>
          <TD className="@max-4xl:justify-start">المجموع (غير الملغاة)</TD>
          <TD label="المبلغ" className="tabular-nums">{formatMoney(report.total_active)}</TD>
          <TD colSpan={4} className="@max-4xl:hidden" />
        </TR>
      </TFoot>
    </Table>
  );
}
