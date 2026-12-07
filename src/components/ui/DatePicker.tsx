'use client';

import { Popover } from '@base-ui/react/popover';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { formatMonthYear, formatWorkDay, WEEKDAYS_FROM_SATURDAY } from '@/lib/format';

type DatePickerProps = {
  /** "YYYY-MM-DD", or empty. */
  value: string;
  onChange: (value: string | null) => void;
  placeholder?: string;
  className?: string;
  'aria-label'?: string;
};

const pad = (n: number) => String(n).padStart(2, '0');
const toValue = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;

function parse(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? { year: Number(match[1]), month: Number(match[2]) - 1 } : null;
}

/**
 * A day picker (calendar in a popover). It only picks a calendar date for a filter: the work day
 * itself always comes from the server, so there is no "today" button built from the PC clock.
 */
export function DatePicker({ value, onChange, placeholder = 'اختر يوماً', className, ...props }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const initial = parse(value);
  // Opening month only: the selected one, else the current calendar month.
  const [view, setView] = useState(() => initial ?? { year: new Date().getFullYear(), month: new Date().getMonth() });

  const onOpenChange = (next: boolean) => {
    if (next) {
      const selected = parse(value);
      if (selected) setView(selected);
    }
    setOpen(next);
  };

  const move = (delta: number) =>
    setView(({ year, month }) => {
      const m = month + delta;
      return { year: year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 };
    });

  const daysInMonth = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();
  // getUTCDay: 0 = Sunday ... 6 = Saturday. Shift so Saturday is column 0.
  const offset = (new Date(Date.UTC(view.year, view.month, 1)).getUTCDay() + 1) % 7;
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <div
        className={cn(
          'flex h-11 w-full items-center rounded-lg border border-border bg-input text-sm shadow-input transition-[border-color,box-shadow] hover:border-border-strong',
          open && 'border-foreground ring-3 ring-ring',
          className,
        )}
      >
        <Popover.Trigger
          aria-label={props['aria-label']}
          className="flex h-full min-w-0 flex-1 items-center gap-2 px-3 text-start outline-none"
        >
          <CalendarDays className="size-4 shrink-0 text-muted" aria-hidden />
          <span className={cn('truncate tabular-nums', value ? 'text-foreground' : 'text-muted')}>
            {value ? formatWorkDay(value) : placeholder}
          </span>
        </Popover.Trigger>
        {value ? (
          <button
            type="button"
            aria-label="مسح التاريخ"
            onClick={() => onChange(null)}
            className="flex h-full items-center px-3 text-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="start" className="z-50">
          <Popover.Popup className="w-72 rounded-lg border border-border bg-surface p-3 shadow-pop outline-none">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="الشهر السابق"
                onClick={() => move(-1)}
                className="flex size-8 items-center justify-center rounded-md text-foreground hover:bg-surface-muted"
              >
                <ChevronRight className="size-4 ltr:rotate-180" />
              </button>
              <p className="text-sm font-bold text-foreground tabular-nums">{formatMonthYear(view.year, view.month)}</p>
              <button
                type="button"
                aria-label="الشهر التالي"
                onClick={() => move(1)}
                className="flex size-8 items-center justify-center rounded-md text-foreground hover:bg-surface-muted"
              >
                <ChevronLeft className="size-4 ltr:rotate-180" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS_FROM_SATURDAY.map((day) => (
                <span key={day} className="py-1 text-xs font-semibold text-muted">
                  {day}
                </span>
              ))}
              {cells.map((day, i) => {
                if (day === null) return <span key={`empty-${i}`} />;
                const dayValue = toValue(view.year, view.month, day);
                const selected = dayValue === value;
                return (
                  <button
                    key={dayValue}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      onChange(dayValue);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex size-9 items-center justify-center rounded-md text-sm tabular-nums transition-colors',
                      selected
                        ? 'bg-primary font-bold text-primary-foreground'
                        : 'text-foreground hover:bg-primary-soft',
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {value ? (
              <div className="mt-3 flex justify-end border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onChange(null);
                    setOpen(false);
                  }}
                  className="rounded-md px-3 py-1.5 text-sm font-semibold text-muted hover:bg-surface-muted hover:text-foreground"
                >
                  مسح
                </button>
              </div>
            ) : null}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
