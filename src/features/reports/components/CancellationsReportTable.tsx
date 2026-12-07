import { Badge } from '@/components/ui/Badge';
import { Table, TBody, TD, TFoot, TH, THead, TR } from '@/components/ui/Table';
import type { CancellationsReport } from '@/lib/api/types';

/** Cancelled orders per reason, most first. A disabled reason still shows if it was used. */
export function CancellationsReportTable({ report }: { report: CancellationsReport }) {
  return (
    <Table>
      <THead>
        <tr>
          <TH>سبب الإلغاء</TH>
          <TH>العدد</TH>
        </tr>
      </THead>
      <TBody>
        {report.rows.map((row) => (
          <TR key={row.cancel_reason.id}>
            <TD label="سبب الإلغاء">
              <span className="flex flex-wrap items-center gap-2">
                {row.cancel_reason.text}
                {row.cancel_reason.is_active ? null : <Badge>معطّل</Badge>}
              </span>
            </TD>
            <TD label="العدد" className="tabular-nums">{row.count}</TD>
          </TR>
        ))}
      </TBody>
      <TFoot>
        <TR>
          <TD className="@max-4xl:justify-start">المجموع</TD>
          <TD label="العدد" className="tabular-nums">{report.total}</TD>
        </TR>
      </TFoot>
    </Table>
  );
}
