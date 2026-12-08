'use client';

import { MapPin, Plus, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { AddressFormDialog } from '@/features/customers/components/AddressFormDialog';
import type { CustomerDetail } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';

/** A found customer on the new-order screen: name, address cards to pick from, and "new address". */
export function CustomerAddressPicker({
  customer,
  addressId,
  onAddressChange,
  error,
}: {
  customer: CustomerDetail;
  addressId: number | null;
  onAddressChange: (id: number) => void;
  error?: string;
}) {
  const [adding, setAdding] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 rounded-lg bg-surface-muted px-3 py-2.5">
        <UserRound className="size-5 text-muted" aria-hidden />
        <div className="flex flex-col">
          <Link href={`/customers/${customer.id}`} className="font-semibold underline-offset-4 hover:underline">
            {customer.name}
          </Link>
          <span className="text-xs text-muted">{customer.orders_count} طلب سابق</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">العنوان</span>
        <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden />
          عنوان جديد
        </Button>
      </div>
      {customer.addresses.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
          لا يوجد عناوين، أضف عنواناً.
        </p>
      ) : (
        <div role="radiogroup" aria-label="العنوان" className="grid gap-2 md:grid-cols-2">
          {customer.addresses.map((address) => {
            const checked = address.id === addressId;
            return (
              <button
                key={address.id}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => onAddressChange(address.id)}
                className={cn(
                  'flex items-start gap-3 rounded-lg border p-3 text-start text-sm transition-colors',
                  checked
                    ? 'border-secondary bg-secondary text-secondary-foreground shadow-card [&_.text-foreground]:text-secondary-foreground [&_.text-muted]:text-sidebar-muted'
                    : 'border-border bg-surface hover:border-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-md',
                    checked ? 'bg-primary text-primary-foreground' : 'bg-primary-soft',
                  )}
                >
                  <MapPin className="size-4" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-semibold">
                    {address.label ?? 'عنوان'}
                    {address.area ? <span className="font-normal text-muted"> · {address.area.name}</span> : null}
                  </span>
                  <span className="text-foreground">{address.text}</span>
                  <span className="text-xs text-muted">
                    {address.last_used_at ? `آخر استخدام ${formatDateTime(address.last_used_at)}` : 'لم يُستخدم بعد'}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      {error ? <p className="text-xs font-medium text-danger">{error}</p> : null}
      <AddressFormDialog customerId={customer.id} open={adding} onOpenChange={setAdding} />
    </div>
  );
}
