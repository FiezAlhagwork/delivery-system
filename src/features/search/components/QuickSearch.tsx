'use client';

import { ClipboardList, Search, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { toApiError } from '@/lib/api/errors';
import { cn } from '@/lib/cn';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { useQuickSearch } from '../hooks';

/**
 * The header search bar (SRS §5.2): an order number or a mobile number. Results open below;
 * Enter opens the only result.
 */
export function QuickSearch({ className }: { className?: string }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const q = useDebouncedValue(text.trim());
  const search = useQuickSearch(q);

  const orders = search.data?.orders ?? [];
  const customers = search.data?.customers ?? [];
  const links = [
    ...orders.map((order) => `/orders/${order.id}`),
    ...customers.map((customer) => `/customers/${customer.id}`),
  ];

  const close = () => {
    setOpen(false);
    setText('');
  };

  /** Enter on a single result. Clicks go through the result's Link itself. */
  const go = (href: string) => {
    close();
    router.push(href);
  };

  const showPanel = open && q.length > 0;

  return (
    <div
      ref={box}
      className={cn('relative w-full max-w-md', className)}
      onBlur={(e) => {
        if (!box.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <div className="flex h-10 items-center gap-2 rounded-lg border border-border bg-surface-muted px-3 text-sm transition-colors focus-within:border-foreground focus-within:bg-surface">
        <Search className="size-4 shrink-0 text-muted" aria-hidden />
        <input
          type="text"
          inputMode="search"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
            if (e.key === 'Enter' && links.length === 1 && links[0]) go(links[0]);
          }}
          placeholder="رقم طلب أو موبايل"
          aria-label="بحث سريع برقم الطلب أو الموبايل"
          className="min-w-0 flex-1 bg-transparent text-foreground placeholder:text-muted focus:outline-none"
        />
        {search.isFetching ? <Spinner /> : null}
        {text ? (
          <button type="button" aria-label="مسح البحث" onClick={() => setText('')} className="text-muted hover:text-foreground">
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      {showPanel ? (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-lg border border-border bg-surface shadow-pop">
          {search.isError ? (
            // 429 TOO_MANY_REQUESTS lands here too: a quiet line, no toast.

            <p className="px-4 py-3 text-sm text-muted">{toApiError(search.error).message}</p>
          ) : search.isPending ? (
            <p className="px-4 py-3 text-sm text-muted">جارٍ البحث…</p>
          ) : orders.length === 0 && customers.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">لا نتائج. ابحث برقم طلب أو رقم موبايل.</p>
          ) : (
            <div className="max-h-96 overflow-y-auto py-1">
              {customers.length > 0 ? (
                <Section title="الزبائن">
                  {customers.map((customer) => (
                    <Link
                      key={customer.id}
                      href={`/customers/${customer.id}`}
                      onClick={close}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-surface-muted focus:bg-surface-muted focus:outline-none"
                    >
                      <UserRound className="size-4 text-muted" aria-hidden />
                      <span className="flex-1 font-semibold">{customer.name}</span>
                      <span className="text-xs text-muted tabular-nums">{customer.mobile}</span>
                    </Link>
                  ))}
                </Section>
              ) : null}
              {orders.length > 0 ? (
                <Section title="الطلبات">
                  {orders.map((order) => (
                    <Link
                      key={order.id}
                      href={`/orders/${order.id}`}
                      onClick={close}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-surface-muted focus:bg-surface-muted focus:outline-none"
                    >
                      <ClipboardList className="size-4 text-muted" aria-hidden />
                      <span className="font-bold tabular-nums">#{order.number}</span>
                      <span className="min-w-0 flex-1 truncate text-muted">{order.customer_name}</span>
                      <StatusBadge status={order.status} />
                    </Link>
                  ))}
                </Section>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-1">
      <p className="px-4 pt-1 pb-1.5 text-xs font-semibold text-muted">{title}</p>
      <div className="text-sm">{children}</div>
    </div>
  );
}
