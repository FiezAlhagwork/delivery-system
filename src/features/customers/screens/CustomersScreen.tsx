'use client';

import { Plus, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { Pagination } from '@/components/ui/Pagination';
import { SearchInput } from '@/components/ui/SearchInput';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { Can } from '@/lib/auth/Can';
import { formatDate } from '@/lib/format';
import { useUrlParams } from '@/lib/use-url-params';
import { CustomerFormDialog } from '../components/CustomerFormDialog';
import { useCustomers } from '../hooks';

export function CustomersScreen() {
  const url = useUrlParams();
  const q = url.get('q');
  const page = url.getPage();
  const [adding, setAdding] = useState(false);

  const customers = useCustomers({ q, page });

  return (
    <PageShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          value={q}
          onSearch={(value) => url.set({ q: value, page: null })}
          placeholder="ابحث بالاسم أو الرقم"
          className="max-w-sm"
        />
        <Can permission="customers.manage">
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden />
            إضافة زبون
          </Button>
        </Can>
      </div>

      <Card>
        {customers.isPending ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : customers.isError ? (
          <EmptyState
            icon={<Users />}
            title="تعذّر تحميل الزبائن"
            action={
              <Button variant="outline" onClick={() => void customers.refetch()}>
                إعادة المحاولة
              </Button>
            }
          />
        ) : customers.data.data.length === 0 ? (
          <EmptyState
            icon={<Users />}
            title={q ? 'لا يوجد زبون مطابق' : 'لا يوجد زبائن بعد'}
            description={q ? 'جرّب جزءاً من الاسم أو 3 أرقام من الموبايل على الأقل.' : undefined}
          />
        ) : (
          <>
            <Table className={customers.isPlaceholderData ? 'opacity-60' : undefined}>
              <THead>
                <tr>
                  <TH>الزبون</TH>
                  <TH>الموبايل</TH>
                  <TH>الطلبات</TH>
                  <TH>أُضيف</TH>
                </tr>
              </THead>
              <TBody>
                {customers.data.data.map((customer) => (
                  <TR key={customer.id}>
                    <TD label="الزبون">
                      <Link
                        href={`/customers/${customer.id}`}
                        className="font-semibold whitespace-nowrap underline-offset-4 hover:underline"
                      >
                        {customer.name}
                      </Link>
                    </TD>
                    <TD label="الموبايل" className="tabular-nums">
                      {customer.mobile}
                    </TD>
                    <TD label="الطلبات" className="tabular-nums">{customer.orders_count}</TD>
                    <TD label="أُضيف" className="text-muted">{formatDate(customer.created_at)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination
              className="border-t border-border"
              page={customers.data.meta.current_page}
              lastPage={customers.data.meta.last_page}
              perPage={customers.data.meta.per_page}
              total={customers.data.meta.total}
              disabled={customers.isPlaceholderData}
              onPageChange={(next) => url.set({ page: next > 1 ? next : null })}
            />
          </>
        )}
      </Card>

      <CustomerFormDialog open={adding} onOpenChange={setAdding} />
    </PageShell>
  );
}
