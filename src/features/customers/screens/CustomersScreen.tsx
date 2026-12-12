'use client';

import { Plus, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ListPagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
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
          onSearch={(value) => url.setFilter({ q: value })}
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
        <QueryState
          query={customers}
          icon={<Users />}
          errorTitle="تعذّر تحميل الزبائن"
          isEmpty={(list) => list.data.length === 0}
          emptyTitle={q ? 'لا يوجد زبون مطابق' : 'لا يوجد زبائن بعد'}
          emptyDescription={q ? 'جرّب جزءاً من الاسم أو 3 أرقام من الموبايل على الأقل.' : undefined}
          rows={6}
        >
          {(list) => (
            <>
              <Table>
                <THead>
                  <tr>
                    <TH>الزبون</TH>
                    <TH>الموبايل</TH>
                    <TH>الطلبات</TH>
                    <TH>أُضيف</TH>
                  </tr>
                </THead>
                <TBody>
                  {list.data.map((customer) => (
                    <TR key={customer.id} href={`/customers/${customer.id}`}>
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
              <ListPagination meta={list.meta} disabled={customers.isPlaceholderData} onPageChange={url.setPage} />
            </>
            )}
        </QueryState>
      </Card>

      <CustomerFormDialog open={adding} onOpenChange={setAdding} />
    </PageShell>
  );
}
