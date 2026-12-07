'use client';

import { Check, Clock, Inbox, Truck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useSelectableCaptains } from '@/features/captains/hooks';
import type { CaptainWithStatus } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatTime } from '@/lib/format';

type Props = {
  value: number | null;
  onChange: (captain: CaptainWithStatus | null) => void;
  /** Offers "no captain" (the order waits in the queue). New order only. */
  allowNone?: boolean;
  error?: string;
};

/**
 * The captain queue from GET /captains/selectable, in the server's order: available by turn, then
 * busy (fewest orders first), then full (`selectable: false`, shown but not choosable).
 */
export function CaptainPicker({ value, onChange, allowNone = false, error }: Props) {
  const captains = useSelectableCaptains();

  if (captains.isPending) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    );
  }

  if (captains.isError) {
    return (
      <EmptyState
        icon={<Truck />}
        title="تعذّر تحميل الكباتن"
        action={
          <Button variant="outline" size="sm" onClick={() => void captains.refetch()}>
            إعادة المحاولة
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-2" role="radiogroup" aria-label="الكابتن" aria-invalid={Boolean(error)}>
      {allowNone ? (
        <Option checked={value === null} onSelect={() => onChange(null)}>
          <span className="flex size-9 items-center justify-center rounded-md bg-surface-muted text-muted group-aria-checked:bg-primary group-aria-checked:text-primary-foreground">
            <Inbox className="size-4" aria-hidden />
          </span>
          <span className="flex flex-col">
            <span className="font-semibold">بدون كابتن الآن</span>
            <span className="text-xs text-muted">ينزل الطلب لقائمة الانتظار</span>
          </span>
        </Option>
      ) : null}

      {captains.data.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
          لا يوجد كباتن حاضرون الآن.
        </p>
      ) : (
        captains.data.map((captain) => (
          <Option
            key={captain.id}
            checked={value === captain.id}
            disabled={!captain.selectable}
            onSelect={() => onChange(captain)}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-sm font-bold text-primary tabular-nums group-aria-checked:bg-primary group-aria-checked:text-primary-foreground">
              {captain.queue_position ?? captain.name.charAt(0)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{captain.name}</span>
                <StatusBadge captain={captain.status} />
              </span>
              {captain.current_orders.length > 0 ? (
                <span className="truncate text-xs text-muted">
                  معه {captain.open_orders_count}: {captain.current_orders.map((o) => o.address_text).join('، ')}
                </span>
              ) : captain.waiting_since ? (
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Clock className="size-3" aria-hidden />
                  ينتظر منذ {formatTime(captain.waiting_since)}
                </span>
              ) : null}
            </span>
          </Option>
        ))
      )}
      {error ? <p className="text-xs font-medium text-danger">{error}</p> : null}
    </div>
  );
}

function Option({
  checked,
  disabled,
  onSelect,
  children,
}: {
  checked: boolean;
  disabled?: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'group flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-start text-sm transition-colors',
        checked
          ? 'border-secondary bg-secondary text-secondary-foreground shadow-card [&_.text-muted]:text-sidebar-muted'
          : 'border-border bg-surface hover:border-foreground',
        'disabled:cursor-not-allowed disabled:opacity-50',
      )}
    >
      {children}
      <span
        aria-hidden
        className={cn(
          'ms-auto flex size-5 shrink-0 items-center justify-center rounded-full border-2',
          checked ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong',
        )}
      >
        {checked ? <Check className="size-3" strokeWidth={3} /> : null}
      </span>
    </button>
  );
}
