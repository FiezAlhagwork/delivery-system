'use client';

import { Plus, Truck } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { SearchInput } from '@/components/ui/SearchInput';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Switch } from '@/components/ui/Switch';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { Can } from '@/lib/auth/Can';
import { usePermission } from '@/lib/auth/use-me';
import { formatMoney } from '@/lib/format';
import { useUrlParams } from '@/lib/use-url-params';
import { CaptainActions } from '../components/CaptainActions';
import { CaptainFormDialog } from '../components/CaptainFormDialog';
import { useCaptains } from '../hooks';

export function CaptainsScreen() {
  const url = useUrlParams();
  const q = url.get('q');
  const includeInactive = url.get('inactive') === '1';
  const { can } = usePermission();
  const showBalance = can('accounting.manage');
  const [adding, setAdding] = useState(false);

  const captains = useCaptains({ q, includeInactive: includeInactive && can('captains.manage') });

  return (
    <PageShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-4">
          <SearchInput
            value={q}
            onSearch={(value) => url.set({ q: value })}
            placeholder="ابحث بالاسم أو الرقم"
            className="max-w-sm"
          />
          <Can permission="captains.manage">
            <Switch
              checked={includeInactive}
              onCheckedChange={(checked) => url.set({ inactive: checked ? '1' : null })}
              label="إظهار الموقوفين"
            />
          </Can>
        </div>
        <Can permission="captains.manage">
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden />
            إضافة كابتن
          </Button>
        </Can>
      </div>

      <Card>
        {captains.isPending ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : captains.isError ? (
          <EmptyState
            icon={<Truck />}
            title="تعذّر تحميل الكباتن"
            action={
              <Button variant="outline" onClick={() => void captains.refetch()}>
                إعادة المحاولة
              </Button>
            }
          />
        ) : captains.data.length === 0 ? (
          <EmptyState
            icon={<Truck />}
            title={q ? 'لا يوجد كابتن مطابق' : 'لا يوجد كباتن بعد'}
            description={q ? 'جرّب اسماً أو رقماً آخر.' : undefined}
          />
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>الكابتن</TH>
                <TH>الموبايل</TH>
                <TH>الحالة</TH>
                <TH>الطلبات المفتوحة</TH>
                {showBalance ? <TH>الرصيد</TH> : null}
                <TH className="w-12">
                  <span className="sr-only">إجراءات</span>
                </TH>
              </tr>
            </THead>
            <TBody>
              {captains.data.map((captain) => (
                <TR key={captain.id}>
                  <TD label="الكابتن">
                    <Link
                      href={`/captains/${captain.id}`}
                      className="font-semibold whitespace-nowrap underline-offset-4 hover:underline"
                    >
                      {captain.name}
                    </Link>
                  </TD>
                  <TD label="الموبايل" className="tabular-nums">
                    {captain.mobile}
                  </TD>
                  <TD label="الحالة">
                    <StatusBadge captain={captain.status} />
                  </TD>
                  <TD label="الطلبات المفتوحة" className="tabular-nums">{captain.open_orders_count}</TD>
                  {showBalance ? (
                    <TD label="الرصيد" className="tabular-nums">
                      {captain.balance === undefined ? '—' : formatMoney(captain.balance)}
                    </TD>
                  ) : null}
                  <TD>
                    <CaptainActions captain={captain} />
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <CaptainFormDialog open={adding} onOpenChange={setAdding} />
    </PageShell>
  );
}
