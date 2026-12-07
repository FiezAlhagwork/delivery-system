import Link from 'next/link';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import type { AbsencesReport } from '@/lib/api/types';
import { formatDateTime, formatWorkDay } from '@/lib/format';

/** Absent days per captain (most first), each day with its note, who recorded it and when he returned. */
export function AbsencesReportTable({ report }: { report: AbsencesReport }) {
  return (
    <Table>
      <THead>
        <tr>
          <TH>الكابتن</TH>
          <TH>أيام الغياب</TH>
          <TH>التفاصيل</TH>
        </tr>
      </THead>
      <TBody>
        {report.map((row) => (
          <TR key={row.captain.id}>
            <TD label="الكابتن" className="align-top">
              <Link href={`/captains/${row.captain.id}`} className="font-semibold hover:underline">
                {row.captain.name}
              </Link>
            </TD>
            <TD label="أيام الغياب" className="align-top font-bold tabular-nums">{row.absent_days}</TD>
            <TD label="التفاصيل" className="@max-4xl:flex-col @max-4xl:items-stretch">
              <ul className="flex flex-col gap-1.5 text-start">
                {row.absences.map((absence) => (
                  <li key={absence.id} className="text-sm">
                    <span className="font-semibold tabular-nums">{formatWorkDay(absence.work_day)}</span>
                    {absence.note ? <span>: {absence.note}</span> : null}
                    <span className="text-xs text-muted">
                      {' '}
                      · سجّله {absence.recorded_by.name ?? '—'}
                      {absence.returned_at ? ` · عاد ${formatDateTime(absence.returned_at)}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
