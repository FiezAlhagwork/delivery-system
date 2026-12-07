'use client';

import { Popover } from '@base-ui/react/popover';
import { Clock } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { formatClock } from '@/lib/format';

type TimePickerProps = {
  /** "HH:mm", 24-hour (as the API takes it). */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  'aria-label'?: string;
  className?: string;
};

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);
const pad = (n: number) => String(n).padStart(2, '0');

function parse(value: string) {
  const [h = 0, m = 0] = value.split(':').map(Number);
  return { hour12: h % 12 === 0 ? 12 : h % 12, minute: m, pm: h >= 12 };
}

const toValue = (hour12: number, minute: number, pm: boolean) =>
  `${pad((hour12 % 12) + (pm ? 12 : 0))}:${pad(minute)}`;

/** A clock time picker in the app's look: hours, minutes (5-minute steps) and صباحاً / مساءً. */
export function TimePicker({ value, onChange, onBlur, className, ...props }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const { hour12, minute, pm } = parse(value);

  const cell = (selected: boolean) =>
    cn(
      'flex h-9 w-full items-center justify-center rounded-md text-sm tabular-nums transition-colors',
      selected ? 'bg-primary font-bold text-primary-foreground' : 'text-foreground hover:bg-primary-soft',
    );

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <Popover.Trigger
        aria-label={props['aria-label']}
        className={cn(
          'flex h-11 w-full items-center gap-2 rounded-lg border border-border bg-input px-3 text-start text-sm shadow-input transition-[border-color,box-shadow] outline-none hover:border-border-strong',
          open && 'border-foreground ring-3 ring-ring',
          className,
        )}
      >
        <Clock className="size-4 shrink-0 text-muted" aria-hidden />
        <span className="font-semibold text-foreground tabular-nums">{value ? formatClock(value) : 'اختر وقتاً'}</span>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="start" className="z-50">
          <Popover.Popup className="w-[22rem] max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-surface p-3 shadow-pop outline-none">
            <div className="grid grid-cols-[1fr_1fr_auto] gap-4">
              <Column title="الساعة">
                {HOURS.map((h) => (
                  <button key={h} type="button" className={cell(h === hour12)} onClick={() => onChange(toValue(h, minute, pm))}>
                    {h}
                  </button>
                ))}
              </Column>
              <Column title="الدقيقة">
                {MINUTES.map((m) => (
                  <button key={m} type="button" className={cell(m === minute)} onClick={() => onChange(toValue(hour12, m, pm))}>
                    {pad(m)}
                  </button>
                ))}
              </Column>
              <Column title="الفترة" grid={false}>
                <button type="button" className={cn(cell(!pm), 'px-3')} onClick={() => onChange(toValue(hour12, minute, false))}>
                  صباحاً
                </button>
                <button type="button" className={cn(cell(pm), 'px-3')} onClick={() => onChange(toValue(hour12, minute, true))}>
                  مساءً
                </button>
              </Column>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
              <span className="text-sm font-bold text-foreground tabular-nums">{formatClock(value)}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md bg-secondary px-4 py-1.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary-hover"
              >
                تم
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Hours and minutes are 3-wide grids (12 each), so everything shows at once: no scrolling. */
function Column({ title, grid = true, children }: { title: string; grid?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-center text-xs font-semibold text-muted">{title}</span>
      <div className={grid ? 'grid grid-cols-3 gap-1' : 'flex flex-col gap-1'}>{children}</div>
    </div>
  );
}
