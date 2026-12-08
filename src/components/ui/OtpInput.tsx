'use client';

import { useState, type Ref } from 'react';
import { cn } from '@/lib/cn';

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  length?: number;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Called once all digits are entered (e.g. to submit). */
  onComplete?: (value: string) => void;
  'aria-label'?: string;
};

/**
 * One real <input> (so paste and SMS / email autofill work) drawn as separate digit boxes.
 * Digits stay left-to-right inside the RTL page.
 */
export function OtpInput({
  value,
  onChange,
  onBlur,
  name,
  ref,
  length = 6,
  invalid,
  disabled,
  autoFocus,
  onComplete,
  'aria-label': ariaLabel = 'رمز التحقق',
}: OtpInputProps) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, length - 1);

  return (
    <div dir="ltr" className="relative flex justify-between gap-2">
      {Array.from({ length }, (_, i) => {
        const isActive = focused && i === active;
        return (
          <div
            key={i}
            aria-hidden
            className={cn(
              'flex h-13 flex-1 items-center justify-center rounded-lg border bg-input text-xl font-bold text-foreground shadow-input transition-[border-color,box-shadow]',
              invalid ? 'border-danger' : value[i] ? 'border-border-strong' : 'border-border',
              isActive && (invalid ? 'ring-3 ring-ring-danger' : 'border-foreground ring-3 ring-ring'),
              disabled && 'bg-surface-muted',
            )}
          >
            {value[i] ?? (isActive ? <span className="h-5 w-px animate-pulse bg-foreground" /> : null)}
          </div>
        );
      })}
      <input
        ref={ref}
        name={name}
        value={value}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, length);
          onChange(digits);
          if (digits.length === length) onComplete?.(digits);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className="absolute inset-0 cursor-text text-transparent caret-transparent opacity-0 focus-visible:outline-none"
      />
    </div>
  );
}
