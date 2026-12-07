'use client';

import { ArrowRight, CalendarX, ClipboardList, MessageCircle, Phone, Truck } from 'lucide-react';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, EmptyState, Skeleton } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { toApiError } from '@/lib/api/errors';
import type { CaptainDetail } from '@/lib/api/types';
import { usePermission } from '@/lib/auth/use-me';
import { formatDateTime, formatMoney, formatTime, formatWorkDay } from '@/lib/format';
import { CaptainActions } from '../components/CaptainActions';
import { useCaptain } from '../hooks';

export function CaptainDetailScreen({ id }: { id: number }) {
  const captain = useCaptain(id);

  if (captain.isPending) {
    return (
      <PageShell>
        <Skeleton className="h-36" />
        <Skeleton className="h-64" />
      </PageShell>
    );
  }

  if (captain.isError) {
    const notFound = toApiError(captain.error).status === 404;
    return (
      <PageShell>
        <Card>
          <EmptyState
            icon={<Truck />}
            title={notFound ? 'الكابتن غير موجود' : 'تعذّر تحميل الكابتن'}
            action={
              notFound ? (
                <BackLink className="self-center" />
              ) : (
                <Button variant="outline" onClick={() => void captain.refetch()}>
                  إعادة المحاولة
                </Button>
              )
            }
          />
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <BackLink />
      <ProfileCard captain={captain.data} />
      <OpenOrdersCard captain={captain.data} />
      <AbsencesCard captain={captain.data} />
    </PageShell>
  );
}

function BackLink({ className = 'self-start' }: { className?: string }) {
  return (
    <Button variant="ghost" size="sm" className={className} nativeButton={false} render={<Link href="/captains" />}>
      <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
      كل الكباتن
    </Button>
  );
}

function ProfileCard({ captain }: { captain: CaptainDetail }) {
  const { can } = usePermission();
  const absence = captain.absence;

  return (
    <Card>
      <CardBody className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-xl bg-secondary text-xl font-bold text-primary">
              {captain.name.charAt(0)}
            </span>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-foreground">{captain.name}</h2>
                <StatusBadge captain={captain.status} />
              </div>
              <span className="flex items-center gap-1.5 text-sm text-muted" dir="ltr">
                <Phone className="size-3.5" aria-hidden />
                {captain.mobile}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" nativeButton={false} render={<a href={captain.whatsapp_url} target="_blank" rel="noreferrer" />}>
              <MessageCircle className="size-4" aria-hidden />
              واتساب
            </Button>
            <CaptainActions captain={captain} />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
          <Stat label="الطلبات المفتوحة" value={String(captain.open_orders_count)} />
          {captain.queue_position !== null ? <Stat label="الدور" value={String(captain.queue_position)} /> : null}
          {captain.waiting_since ? <Stat label="ينتظر منذ" value={formatTime(captain.waiting_since)} /> : null}
          {can('accounting.manage') && captain.balance !== undefined ? (
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted">الرصيد</dt>
              <dd>
                <Link
                  href={`/accounting/${captain.id}`}
                  className="text-lg font-bold text-foreground tabular-nums hover:underline"
                >
                  {formatMoney(captain.balance)}
                </Link>
              </dd>
            </div>
          ) : null}
        </dl>

        {absence && absence.returned_at === null ? (
          <p className="rounded-lg bg-captain-absent-soft px-3 py-2.5 text-sm text-captain-absent">
            غائب اليوم ({formatWorkDay(absence.work_day)}){absence.note ? `: ${absence.note}` : ''}
          </p>
        ) : null}
        {captain.notes ? <p className="text-sm text-muted">{captain.notes}</p> : null}
      </CardBody>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-lg font-bold text-foreground tabular-nums">{value}</dd>
    </div>
  );
}

function OpenOrdersCard({ captain }: { captain: CaptainDetail }) {
  return (
    <Card>
      <CardHeader title="الطلبات المفتوحة" />
      {captain.open_orders.length === 0 ? (
        <EmptyState icon={<ClipboardList />} title="لا يوجد طلبات مفتوحة" />
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>رقم الطلب</TH>
              <TH>الزبون</TH>
              <TH>العنوان</TH>
              <TH>أُسند</TH>
              <TH>الحالة</TH>
            </tr>
          </THead>
          <TBody>
            {captain.open_orders.map((order) => (
              <TR key={order.id}>
                <TD label="رقم الطلب" className="font-semibold tabular-nums">
                  <Link href={`/orders/${order.id}`} className="underline-offset-4 hover:underline">
                    #{order.number}
                  </Link>
                </TD>
                <TD label="الزبون">{order.customer_name}</TD>
                <TD label="العنوان" className="max-w-xs truncate">{order.address_text}</TD>
                <TD label="أُسند">{order.assigned_at ? formatTime(order.assigned_at) : '—'}</TD>
                <TD label="الحالة">
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={order.status} />
                    {order.alerts.is_late ? <StatusBadge alert="late" /> : null}
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}

function AbsencesCard({ captain }: { captain: CaptainDetail }) {
  return (
    <Card>
      <CardHeader title="سجل الغياب" />
      {captain.absences.length === 0 ? (
        <EmptyState icon={<CalendarX />} title="لا يوجد غياب مسجّل" />
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>يوم العمل</TH>
              <TH>ملاحظة</TH>
              <TH>سجّله</TH>
              <TH>وقت التسجيل</TH>
              <TH>عاد</TH>
            </tr>
          </THead>
          <TBody>
            {captain.absences.map((absence) => (
              <TR key={absence.id}>
                <TD label="يوم العمل" className="tabular-nums">{formatWorkDay(absence.work_day)}</TD>
                <TD label="ملاحظة" className="max-w-xs truncate">{absence.note ?? '—'}</TD>
                <TD label="سجّله">{absence.recorded_by.name ?? '—'}</TD>
                <TD label="وقت التسجيل">{formatDateTime(absence.recorded_at)}</TD>
                <TD label="عاد">{absence.returned_at ? formatTime(absence.returned_at) : '—'}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}
