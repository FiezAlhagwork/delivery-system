'use client';

import { Calculator } from 'lucide-react';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { formatMoney } from '@/lib/format';
import { useAccounts } from '../hooks';

/** Every captain's balance: office shares of delivered orders minus payments (computed by the server). */
export function AccountsScreen() {
  const accounts = useAccounts();

  return (
    <PageShell>
      <Card>
        {accounts.isPending ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : accounts.isError ? (
          <EmptyState
            icon={<Calculator />}
            title="تعذّر تحميل الحسابات"
            action={
              <Button variant="outline" onClick={() => void accounts.refetch()}>
                إعادة المحاولة
              </Button>
            }
          />
        ) : accounts.data.length === 0 ? (
          <EmptyState icon={<Calculator />} title="لا يوجد حسابات بعد" />
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>الكابتن</TH>
                <TH>الطلبات المسلّمة</TH>
                <TH>المستحق</TH>
                <TH>المدفوع</TH>
                <TH>الرصيد</TH>
              </tr>
            </THead>
            <TBody>
              {accounts.data.map((account) => (
                <TR key={account.captain.id}>
                  <TD label="الكابتن">
                    <span className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/accounting/${account.captain.id}`}
                        className="font-semibold text-foreground hover:underline"
                      >
                        {account.captain.name}
                      </Link>
                      {account.is_active ? null : <Badge>موقوف</Badge>}
                    </span>
                  </TD>
                  <TD label="الطلبات المسلّمة" className="tabular-nums">
                    {account.delivered_orders_count}
                  </TD>
                  <TD label="المستحق" className="tabular-nums">
                    {formatMoney(account.total_due)}
                  </TD>
                  <TD label="المدفوع" className="tabular-nums">
                    {formatMoney(account.total_paid)}
                  </TD>
                  <TD label="الرصيد" className="font-bold tabular-nums">
                    {formatMoney(account.balance)}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </PageShell>
  );
}
