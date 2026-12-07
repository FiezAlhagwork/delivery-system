'use client';

import { ChevronDown, History } from 'lucide-react';
import { Fragment, useState } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { DatePicker } from '@/components/ui/DatePicker';
import { Pagination } from '@/components/ui/Pagination';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { useUsers } from '@/features/users/hooks';
import type { ActivityEvent, ActivityLog, EntityType } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';
import { useUrlParams } from '@/lib/use-url-params';
import { ChangesView } from '../components/ChangesView';
import { useActivityLogs } from '../hooks';
import type { ActivityLogParams } from '../keys';
import { describeLog, ENTITY_LABELS, EVENT_LABELS } from '../labels';

const ALL = 'all';
const optionsOf = <K extends string>(labels: Record<K, string>) => [
  { value: ALL, label: 'الكل' },
  ...(Object.keys(labels) as K[]).map((value) => ({ value: value as string, label: labels[value] })),
];
const ENTITY_OPTIONS = optionsOf(ENTITY_LABELS);
const EVENT_OPTIONS = optionsOf(EVENT_LABELS);

const toInt = (value: string) => {
  const n = Number(value);
  return value && Number.isInteger(n) && n > 0 ? n : null;
};

export function ActivityLogScreen() {
  const url = useUrlParams();
  const users = useUsers();

  const params: ActivityLogParams = {
    page: url.getPage(),
    orderNumber: toInt(url.get('order')),
    userId: toInt(url.get('user')),
    entityType: (url.get('entity') || null) as EntityType | null,
    event: (url.get('event') || null) as ActivityEvent | null,
    from: url.get('from') || null,
    to: url.get('to') || null,
  };
  const logs = useActivityLogs(params);

  /** Any filter change starts again from page 1. */
  const filter = (updates: Record<string, string | null>) => url.set({ ...updates, page: null });
  const fromSelect = (value: string | null) => (value === ALL ? null : value);

  const userOptions = [
    { value: ALL, label: 'الكل' },
    ...(users.data ?? []).map((user) => ({ value: String(user.id), label: user.name ?? user.email })),
  ];

  return (
    <PageShell description="كل عملية في النظام مسجّلة هنا للقراءة فقط.">
      <Card className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="رقم الطلب">
          <SearchInput
            value={url.get('order')}
            onSearch={(value) => filter({ order: value.replace(/\D/g, '') || null })}
            placeholder="مثال: 1024"
          />
        </Field>
        <Field label="المستخدم">
          <Select
            options={userOptions}
            value={url.get('user') || ALL}
            onChange={(value) => filter({ user: fromSelect(value) })}
          />
        </Field>
        <Field label="النوع">
          <Select
            options={ENTITY_OPTIONS}
            value={url.get('entity') || ALL}
            onChange={(value) => filter({ entity: fromSelect(value) })}
          />
        </Field>
        <Field label="الحدث">
          <Select
            options={EVENT_OPTIONS}
            value={url.get('event') || ALL}
            onChange={(value) => filter({ event: fromSelect(value) })}
          />
        </Field>
        <Field label="من يوم عمل">
          <DatePicker value={url.get('from')} onChange={(value) => filter({ from: value })} />
        </Field>
        <Field label="إلى يوم عمل">
          <DatePicker value={url.get('to')} onChange={(value) => filter({ to: value })} />
        </Field>
      </Card>

      <Card>
        {logs.isPending ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : logs.isError ? (
          <EmptyState
            icon={<History />}
            title="تعذّر تحميل السجل"
            action={
              <Button variant="outline" onClick={() => void logs.refetch()}>
                إعادة المحاولة
              </Button>
            }
          />
        ) : logs.data.data.length === 0 ? (
          <EmptyState icon={<History />} title="لا يوجد عمليات مطابقة" />
        ) : (
          <>
            <Table className={logs.isPlaceholderData ? 'opacity-60' : undefined}>
              <THead>
                <tr>
                  <TH>الوقت</TH>
                  <TH>المستخدم</TH>
                  <TH>العملية</TH>
                  <TH className="w-28">
                    <span className="sr-only">التفاصيل</span>
                  </TH>
                </tr>
              </THead>
              <TBody>
                {logs.data.data.map((log) => (
                  <LogRow key={log.id} log={log} />
                ))}
              </TBody>
            </Table>
            <Pagination
              className="border-t border-border"
              page={logs.data.meta.current_page}
              lastPage={logs.data.meta.last_page}
              perPage={logs.data.meta.per_page}
              total={logs.data.meta.total}
              disabled={logs.isPlaceholderData}
              onPageChange={(next) => url.set({ page: next > 1 ? next : null })}
            />
          </>
        )}
      </Card>
    </PageShell>
  );
}

function LogRow({ log }: { log: ActivityLog }) {
  const [open, setOpen] = useState(false);
  const hasChanges = Boolean(log.before ?? log.after);

  return (
    <Fragment>
      <TR>
        <TD label="الوقت" className="whitespace-nowrap text-muted tabular-nums">
          {formatDateTime(log.created_at)}
        </TD>
        <TD label="المستخدم" className="whitespace-nowrap">
          {log.user ? log.user.name ?? '—' : <span className="text-muted">النظام</span>}
        </TD>
        <TD label="العملية">
          <span className="font-semibold">{describeLog(log.event, log.entity_type)}</span>
          {log.order_number !== null ? (
            <span className="ms-2 rounded-sm bg-primary-soft px-1.5 py-0.5 text-xs font-bold tabular-nums">
              #{log.order_number}
            </span>
          ) : null}
        </TD>
        <TD>
          {hasChanges ? (
            <Button variant="ghost" size="sm" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
              التفاصيل
              <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden />
            </Button>
          ) : null}
        </TD>
      </TR>
      {open ? (
        <tr className="bg-surface-muted @max-4xl:-mt-3 @max-4xl:block @max-4xl:rounded-b-lg @max-4xl:border @max-4xl:border-t-0 @max-4xl:border-border">
          <td colSpan={4} className="px-4 py-3 @max-4xl:block">
            <ChangesView log={log} />
          </td>
        </tr>
      ) : null}
    </Fragment>
  );
}
