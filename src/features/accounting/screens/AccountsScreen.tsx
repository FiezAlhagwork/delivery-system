'use client';

import { Calculator } from 'lucide-react';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/QueryState';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { formatMoney } from '@/lib/format';
import { useAccounts } from '../hooks';

/** Every captain's balance: office shares of delivered orders minus payments (computed by the server). */
export function AccountsScreen() {
  const accounts = useAccounts();

  return (
    <PageShell>
      <Card>
        <QueryState
          query={accounts}
          icon={<Calculator />}
          errorTitle="تعذّر تحميل الحسابات"
          isEmpty={(list) => list.length === 0}
          emptyTitle="لا يوجد حسابات بعد"
        >
          {(list) => (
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
                {list.map((account) => (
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
        </QueryState>
      </Card>
    </PageShell>
  );
}
