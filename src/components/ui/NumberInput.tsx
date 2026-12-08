'use client';

import { Input as BaseInput } from '@base-ui/react/input';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

export type NumberInputProps = {
  /** NaN while the field is empty (zod then says "أدخل رقماً"). */
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  name?: string;
  /** How much − / + move the value. */
  step?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  'aria-label'?: string;
  className?: string;
};

const button =
  'flex h-full w-12 shrink-0 items-center justify-center text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-4';

/**
 * Whole-number field (money, counts) with large − and + buttons on each side instead of the
 * browser's tiny arrows. Western digits only; anything else typed is dropped.
 */
export function NumberInput({
  value,
  onChange,
  onBlur,
  name,
  step = 1,
  min,
  max,
  disabled,
  autoFocus,
  className,
  ...props
}: NumberInputProps) {
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const current = Number.isFinite(value) ? value : (min ?? 0);

  return (
    <div
      className={cn(
        'flex h-11 w-full items-stretch overflow-hidden rounded-lg border border-border bg-input shadow-input transition-[border-color,box-shadow]',
        'hover:border-border-strong focus-within:border-foreground focus-within:ring-3 focus-within:ring-ring',
        'has-[[aria-invalid=true]]:border-danger',
        className,
      )}
    >
      <button
        type="button"
        aria-label="زيادة"
        className={cn(button, 'border-e border-border')}
        disabled={disabled || (max !== undefined && current >= max)}
        onClick={() => onChange(clamp(current + step))}
      >
        <Plus />
      </button>
      {/* Base UI's input is the Field's control, so the Field label names it. */}
      <BaseInput
        name={name}
        type="text"
        inputMode="numeric"
        dir="ltr"
        autoComplete="off"
        autoFocus={autoFocus}
        disabled={disabled}
        aria-label={props['aria-label']}
        value={Number.isFinite(value) ? String(value) : ''}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '');
          onChange(digits === '' ? Number.NaN : Number(digits));
        }}
        onBlur={onBlur}
        className="min-w-0 flex-1 bg-transparent px-2 text-center text-base font-semibold text-foreground tabular-nums focus:outline-none"
      />
      <button
        type="button"
        aria-label="إنقاص"
        className={cn(button, 'border-s border-border')}
        disabled={disabled || (min !== undefined && current <= min)}
        onClick={() => onChange(clamp(current - step))}
      >
        <Minus />
      </button>
    </div>
  );
}
