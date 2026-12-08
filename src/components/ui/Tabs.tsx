'use client';

import { cn } from '@/lib/cn';

export type TabOption<V extends string> = { value: V; label: string; disabled?: boolean };

/**
 * A row of pill buttons. `tabs` switches what the screen shows (role tablist); `toggle` applies a
 * preset and none may be active (role group + aria-pressed), as in the stats periods.
 */
export function TabBar<V extends string>({
  options,
  value,
  onChange,
  label,
  mode = 'tabs',
  className,
}: {
  options: readonly TabOption<V>[];
  value: V | null;
  onChange: (value: V) => void;
  label: string;
  mode?: 'tabs' | 'toggle';
  className?: string;
}) {
  const tabs = mode === 'tabs';
  return (
    <div
      role={tabs ? 'tablist' : 'group'}
      aria-label={label}
      className={cn('flex flex-wrap gap-1 rounded-lg bg-surface-muted p-1', className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role={tabs ? 'tab' : undefined}
            aria-selected={tabs ? active : undefined}
            aria-pressed={tabs ? undefined : active}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50',
              active ? 'bg-secondary text-secondary-foreground shadow-card' : 'text-muted hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
