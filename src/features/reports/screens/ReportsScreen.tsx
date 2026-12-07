'use client';

import { FileSpreadsheet } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { TabBar } from '@/components/ui/Tabs';
import { WorkDayRangeFields } from '@/components/ui/WorkDayRangeFields';
import { useCaptains } from '@/features/captains/hooks';
import { toApiError } from '@/lib/api/errors';
import { useUrlParams } from '@/lib/use-url-params';
import { AbsencesReportTable } from '../components/AbsencesReportTable';
import { CancellationsReportTable } from '../components/CancellationsReportTable';
import { OrdersReportTable } from '../components/OrdersReportTable';
import { PaymentsReportTable } from '../components/PaymentsReportTable';
import { ReportState } from '../components/ReportState';
import {
  useAbsencesReport,
  useCancellationsReport,
  useExportReport,
  useOrdersReport,
  usePaymentsReport,
} from '../hooks';
import { REPORT_TYPES, type ReportParams, type ReportType } from '../keys';

const ALL = 'all';

const TYPE_LABELS: Record<ReportType, string> = {
  orders: 'الطلبات',
  cancellations: 'الإلغاءات',
  absences: 'الغياب',
  payments: 'الدفعات',
};
const TYPE_TABS = REPORT_TYPES.map((t) => ({ value: t, label: TYPE_LABELS[t] }));

/** Screen 11: four server-computed reports by work-day period (and captain), each exportable to Excel. */
export function ReportsScreen() {
  const url = useUrlParams();
  const captains = useCaptains({ q: '', includeInactive: true });
  const exporter = useExportReport();

  const type = REPORT_TYPES.find((t) => t === url.get('type')) ?? 'orders';
  const byCaptain = type !== 'cancellations';
  const params: ReportParams = {
    from: url.get('from') || null,
    to: url.get('to') || null,
    captainId: byCaptain ? url.getInt('captain') : null,
  };

  const orders = useOrdersReport(params, type === 'orders');
  const cancellations = useCancellationsReport(params, type === 'cancellations');
  const absences = useAbsencesReport(params, type === 'absences');
  const payments = usePaymentsReport(params, type === 'payments');

  const active = { orders, cancellations, absences, payments }[type];
  const fields = active.isError ? toApiError(active.error).fields : {};

  const captainOptions = [
    { value: ALL, label: 'كل الكباتن' },
    ...(captains.data ?? []).map((c) => ({ value: String(c.id), label: c.name })),
  ];

  return (
    <PageShell
      actions={
        <Button
          variant="outline"
          loading={exporter.isPending}
          onClick={() => exporter.mutate({ type, params })}
        >
          <FileSpreadsheet className="size-4" aria-hidden />
          تصدير Excel
        </Button>
      }
    >
      <TabBar
        label="نوع التقرير"
        options={TYPE_TABS}
        value={type}
        onChange={(t) => url.set({ type: t === 'orders' ? null : t })}
        className="self-start"
      />

      <Card className="grid gap-4 p-4 sm:grid-cols-3">
        <WorkDayRangeFields
          from={url.get('from')}
          to={url.get('to')}
          onChange={url.set}
          errors={{ from: fields.from?.[0], to: fields.to?.[0] }}
        />
        {byCaptain ? (
          <Field label="الكابتن" error={fields.captain_id?.[0]}>
            <Select
              options={captainOptions}
              value={url.get('captain') || ALL}
              onChange={(value) => url.set({ captain: value === ALL ? null : value })}
            />
          </Field>
        ) : null}
      </Card>

      <Card>
        {type === 'orders' ? (
          <ReportState query={orders} isEmpty={(r) => r.rows.length === 0}>
            {(r) => <OrdersReportTable report={r} />}
          </ReportState>
        ) : type === 'cancellations' ? (
          <ReportState query={cancellations} isEmpty={(r) => r.rows.length === 0}>
            {(r) => <CancellationsReportTable report={r} />}
          </ReportState>
        ) : type === 'absences' ? (
          <ReportState query={absences} isEmpty={(r) => r.length === 0}>
            {(r) => <AbsencesReportTable report={r} />}
          </ReportState>
        ) : (
          <ReportState query={payments} isEmpty={(r) => r.rows.length === 0}>
            {(r) => <PaymentsReportTable report={r} />}
          </ReportState>
        )}
      </Card>
    </PageShell>
  );
}
