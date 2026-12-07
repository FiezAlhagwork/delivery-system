'use client';

import { ArrowRight, Calculator, HandCoins, Receipt, Truck, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, EmptyState, Skeleton } from '@/components/ui/Card';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { toApiError } from '@/lib/api/errors';
import type { CaptainAccountDetail, Payment } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatDateTime, formatMoney } from '@/lib/format';
import { CancelPaymentDialog } from '../components/CancelPaymentDialog';
import { PaymentDialog } from '../components/PaymentDialog';
import { useAccount } from '../hooks';

export function AccountDetailScreen({ captainId }: { captainId: number }) {
  const account = useAccount(captainId);

  if (account.isPending) {
    return (
      <PageShell>
        <Skeleton className="h-36" />
        <Skeleton className="h-64" />
      </PageShell>
    );
  }

  if (account.isError) {
    const notFound = toApiError(account.error).status === 404;
    return (
      <PageShell>
        <Card>
          <EmptyState
            icon={<Calculator />}
            title={notFound ? 'الكابتن غير موجود' : 'تعذّر تحميل الحساب'}
            action={
              notFound ? (
                <BackLink className="self-center" />
              ) : (
                <Button variant="outline" onClick={() => void account.refetch()}>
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
      <SummaryCard account={account.data} />
      <PaymentsCard payments={account.data.payments} />
    </PageShell>
  );
}

function BackLink({ className = 'self-start' }: { className?: string }) {
  return (
    <Button variant="ghost" size="sm" className={className} nativeButton={false} render={<Link href="/accounting" />}>
      <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
      كل الحسابات
    </Button>
  );
}

function SummaryCard({ account }: { account: CaptainAccountDetail }) {
  const [open, setOpen] = useState<'pay' | 'cancel' | null>(null);
  // Payments come newest first, so the last active payment is the first one not cancelled.
  const lastPayment = account.payments.find((payment) => !payment.is_cancelled) ?? null;

  return (
    <Card>
      <CardBody className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/captains/${account.captain.id}`} className="text-xl font-bold text-foreground hover:underline">
              {account.captain.name}
            </Link>
            {account.is_active ? null : <Badge>موقوف</Badge>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setOpen('pay')} disabled={account.suggested_payment === 0}>
              <HandCoins className="size-4" aria-hidden />
              تسجيل دفعة
            </Button>
            {lastPayment ? (
              <Button variant="outline" onClick={() => setOpen('cancel')}>
                <Undo2 className="size-4" aria-hidden />
                إلغاء آخر دفعة
              </Button>
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href={`/captains/${account.captain.id}`} />}
            >
              <Truck className="size-4" aria-hidden />
              ملف الكابتن
            </Button>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
          <Stat label="الرصيد" value={formatMoney(account.balance)} strong />
          <Stat label="المستحق" value={formatMoney(account.total_due)} />
          <Stat label="المدفوع" value={formatMoney(account.total_paid)} />
          <Stat label="الطلبات المسلّمة" value={String(account.delivered_orders_count)} />
        </dl>
      </CardBody>

      <PaymentDialog account={account} open={open === 'pay'} onOpenChange={(next) => setOpen(next ? 'pay' : null)} />
      {lastPayment ? (
        <CancelPaymentDialog
          captainId={account.captain.id}
          payment={lastPayment}
          open={open === 'cancel'}
          onOpenChange={(next) => setOpen(next ? 'cancel' : null)}
        />
      ) : null}
    </Card>
  );
}

function Stat({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={cn('font-bold text-foreground tabular-nums', strong ? 'text-2xl' : 'text-lg')}>{value}</dd>
    </div>
  );
}

function PaymentsCard({ payments }: { payments: Payment[] }) {
  return (
    <Card>
      <CardHeader title="سجل الدفعات" />
      {payments.length === 0 ? (
        <EmptyState icon={<Receipt />} title="لا يوجد دفعات بعد" />
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>المبلغ</TH>
              <TH>التاريخ</TH>
              <TH>المستلم</TH>
              <TH>الطلبات المقفلة</TH>
              <TH>ملاحظة</TH>
            </tr>
          </THead>
          <TBody>
            {payments.map((payment) => (
              <TR key={payment.id} className={payment.is_cancelled ? 'text-muted' : undefined}>
                <TD label="المبلغ">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={cn('font-bold tabular-nums', payment.is_cancelled && 'line-through')}>
                      {formatMoney(payment.amount)}
                    </span>
                    {payment.is_cancelled ? <Badge tone="danger">ملغاة</Badge> : null}
                  </span>
                </TD>
                <TD label="التاريخ" className="tabular-nums">
                  {formatDateTime(payment.paid_at)}
                </TD>
                <TD label="المستلم">{payment.received_by.name ?? '—'}</TD>
                <TD label="الطلبات المقفلة" className="tabular-nums">
                  {payment.locked_orders_count}
                </TD>
                <TD label="ملاحظة">
                  <span className="flex flex-col gap-0.5">
                    {payment.note ? <span>{payment.note}</span> : payment.is_cancelled ? null : '—'}
                    {payment.is_cancelled ? (
                      <span className="text-xs text-danger">
                        أُلغيت{payment.cancelled_at ? ` ${formatDateTime(payment.cancelled_at)}` : ''}
                        {payment.cancelled_by ? ` بواسطة ${payment.cancelled_by.name ?? '—'}` : ''}
                        {payment.cancel_reason ? `: ${payment.cancel_reason}` : ''}
                      </span>
                    ) : null}
                  </span>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}
