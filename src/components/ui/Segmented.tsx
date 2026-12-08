'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type SegmentedOption<V extends string> = { value: V; label: string; icon?: ReactNode };

type SegmentedProps<V extends string> = {
  options: SegmentedOption<V>[];
  /** null: nothing chosen yet. */
  value: V | null;
  onChange: (value: V) => void;
  'aria-label'?: string;
  className?: string;
};

/**
 * A small set of exclusive choices shown side by side (e.g. delivery method). Each option is a card
 * with a radio dot so it reads as a choice; the chosen one is solid black.
 */
export function Segmented<V extends string>({ options, value, onChange, className, ...props }: SegmentedProps<V>) {
  return (
    <div role="radiogroup" aria-label={props['aria-label']} className={cn('grid grid-cols-2 gap-2', className)}>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex h-12 items-center gap-2.5 rounded-lg border px-3 text-sm font-semibold transition-colors [&_svg]:size-4',
              checked
                ? 'border-secondary bg-secondary text-secondary-foreground shadow-card'
                : 'border-border bg-surface text-foreground hover:border-foreground',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'flex size-4 shrink-0 items-center justify-center rounded-full border-2',
                checked ? 'border-primary' : 'border-border-strong',
              )}
            >
              {checked ? <span className="size-1.5 rounded-full bg-primary" /> : null}
            </span>
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
