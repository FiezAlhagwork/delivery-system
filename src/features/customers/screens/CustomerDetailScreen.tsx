'use client';

import { ArrowRight, Clock, EyeOff, MapPin, MoreHorizontal, Pencil, Phone, Plus, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, EmptyState, Skeleton } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Menu } from '@/components/ui/Menu';
import { Switch } from '@/components/ui/Switch';
import { toast } from '@/components/ui/Toast';
import { toApiError } from '@/lib/api/errors';
import { toastActionError } from '@/lib/api/form-errors';
import type { Address, CustomerDetail } from '@/lib/api/types';
import { Can } from '@/lib/auth/Can';
import { usePermission } from '@/lib/auth/use-me';
import { cn } from '@/lib/cn';
import { formatDate, formatDateTime } from '@/lib/format';
import { CustomerOrdersCard } from '@/features/orders/components/CustomerOrdersCard';
import { AddressFormDialog } from '../components/AddressFormDialog';
import { CustomerFormDialog } from '../components/CustomerFormDialog';
import { useCustomer, useHideAddress } from '../hooks';

export function CustomerDetailScreen({ id }: { id: number }) {
  const [showHidden, setShowHidden] = useState(false);
  const customer = useCustomer(id, showHidden);

  if (customer.isPending) {
    return (
      <PageShell>
        <Skeleton className="h-32" />
        <Skeleton className="h-64" />
      </PageShell>
    );
  }

  if (customer.isError) {
    const notFound = toApiError(customer.error).status === 404;
    return (
      <PageShell>
        <Card>
          <EmptyState
            icon={<Users />}
            title={notFound ? 'الزبون غير موجود' : 'تعذّر تحميل الزبون'}
            action={
              notFound ? (
                <BackLink className="self-center" />
              ) : (
                <Button variant="outline" onClick={() => void customer.refetch()}>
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
      <ProfileCard customer={customer.data} />
      <AddressesCard
        customer={customer.data}
        showHidden={showHidden}
        onShowHiddenChange={setShowHidden}
        refreshing={customer.isPlaceholderData}
      />
      <CustomerOrdersCard customerId={customer.data.id} />
    </PageShell>
  );
}

function BackLink({ className = 'self-start' }: { className?: string }) {
  return (
    <Button variant="ghost" size="sm" className={className} nativeButton={false} render={<Link href="/customers" />}>
      <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
      كل الزبائن
    </Button>
  );
}

function ProfileCard({ customer }: { customer: CustomerDetail }) {
  const [editing, setEditing] = useState(false);

  return (
    <Card>
      <CardBody className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-xl bg-secondary text-xl font-bold text-primary">
            {customer.name.charAt(0)}
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-xl font-bold text-foreground">{customer.name}</h2>
            <span className="flex items-center gap-1.5 text-sm text-muted" dir="ltr">
              <Phone className="size-3.5" aria-hidden />
              {customer.mobile}
            </span>
            <span className="text-xs text-muted">
              {customer.orders_count} طلب · أُضيف {formatDate(customer.created_at)}
            </span>
          </div>
        </div>
        <Can permission="customers.manage">
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil className="size-4" aria-hidden />
            تعديل
          </Button>
        </Can>
      </CardBody>
      <CustomerFormDialog open={editing} onOpenChange={setEditing} customer={customer} />
    </Card>
  );
}

function AddressesCard({
  customer,
  showHidden,
  onShowHiddenChange,
  refreshing,
}: {
  customer: CustomerDetail;
  showHidden: boolean;
  onShowHiddenChange: (value: boolean) => void;
  refreshing: boolean;
}) {
  const [adding, setAdding] = useState(false);

  return (
    <Card>
      <CardHeader
        title="العناوين"
        actions={
          <>
            <Switch checked={showHidden} onCheckedChange={onShowHiddenChange} label="إظهار المخفية" />
            <Can permission="customers.manage">
              <Button size="sm" onClick={() => setAdding(true)}>
                <Plus className="size-4" aria-hidden />
                إضافة عنوان
              </Button>
            </Can>
          </>
        }
      />
      {customer.addresses.length === 0 ? (
        <EmptyState icon={<MapPin />} title="لا يوجد عناوين" />
      ) : (
        <ul className={cn('grid gap-3 p-4 md:grid-cols-2', refreshing && 'opacity-60')}>
          {customer.addresses.map((address) => (
            <AddressRow key={address.id} customerId={customer.id} address={address} />
          ))}
        </ul>
      )}
      <AddressFormDialog customerId={customer.id} open={adding} onOpenChange={setAdding} />
    </Card>
  );
}

function AddressRow({ customerId, address }: { customerId: number; address: Address }) {
  const { can } = usePermission();
  const [editing, setEditing] = useState(false);
  const [confirmHide, setConfirmHide] = useState(false);
  const hide = useHideAddress();

  return (
    <li
      className={cn(
        'flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong',
        address.is_hidden && 'border-dashed bg-surface-muted',
      )}
    >
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-foreground',
          address.is_hidden && 'bg-surface text-muted',
        )}
      >
        <MapPin className="size-5" aria-hidden />
      </span>
      <div className={cn('flex min-w-0 flex-1 flex-col gap-1.5', address.is_hidden && 'opacity-70')}>
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold text-foreground">{address.label ?? 'عنوان'}</p>
          {address.area ? <Badge>{address.area.name}</Badge> : null}
          {address.is_hidden ? <Badge tone="dark">مخفي</Badge> : null}
        </div>
        <p className="text-sm leading-relaxed text-foreground">{address.text}</p>
        <p className="mt-1 flex items-center gap-1.5 border-t border-border pt-2 text-xs text-muted">
          <Clock className="size-3.5" aria-hidden />
          {address.last_used_at ? `آخر استخدام ${formatDateTime(address.last_used_at)}` : 'لم يُستخدم بعد'}
        </p>
      </div>
      {can('customers.manage') ? (
        <>
          <Menu
            trigger={
              <IconButton label="إجراءات العنوان" size="sm">
                <MoreHorizontal className="size-4" />
              </IconButton>
            }
            items={[
              { label: 'تعديل', icon: <Pencil />, onSelect: () => setEditing(true) },
              ...(address.is_hidden
                ? []
                : [
                    {
                      label: 'إخفاء',
                      icon: <EyeOff />,
                      tone: 'danger' as const,
                      onSelect: () => setConfirmHide(true),
                    },
                  ]),
            ]}
          />
          <AddressFormDialog customerId={customerId} open={editing} onOpenChange={setEditing} address={address} />
          <ConfirmDialog
            open={confirmHide}
            onOpenChange={setConfirmHide}
            title="إخفاء العنوان؟"
            description="يختفي من الاختيار عند الطلب الجديد، ويبقى على الطلبات القديمة. لا يُحذف."
            confirmLabel="إخفاء"
            variant="danger"
            loading={hide.isPending}
            onConfirm={() =>
              hide.mutate(address.id, {
                onSuccess: () => toast('أُخفي العنوان', { type: 'success' }),
                onError: toastActionError,
                onSettled: () => setConfirmHide(false),
              })
            }
          />
        </>
      ) : null}
    </li>
  );
}
