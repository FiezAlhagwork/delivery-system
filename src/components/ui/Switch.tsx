'use client';

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { Check } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/lib/cn';

type ToggleProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
};

export function Switch({ checked, onCheckedChange, label, disabled, className }: ToggleProps) {
  const id = useId();
  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <BaseSwitch.Root
        id={id}
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v)}
        disabled={disabled}
        className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-border p-0.5 transition-colors data-[checked]:bg-secondary data-[disabled]:opacity-50"
      >
        <BaseSwitch.Thumb className="size-5 rounded-full bg-surface shadow transition-transform data-[checked]:bg-primary data-[checked]:translate-x-5 rtl:data-[checked]:-translate-x-5" />
      </BaseSwitch.Root>
      <label htmlFor={id} className="text-sm text-foreground">
        {label}
      </label>
    </div>
  );
}

export function Checkbox({ checked, onCheckedChange, label, disabled, className }: ToggleProps) {
  return (
    <label className={cn('inline-flex items-center gap-2 text-sm text-foreground', className)}>
      <BaseCheckbox.Root
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v)}
        disabled={disabled}
        className="flex size-5 items-center justify-center rounded-sm border border-border bg-surface data-[checked]:border-secondary data-[checked]:bg-secondary data-[disabled]:opacity-50"
      >
        <BaseCheckbox.Indicator className="text-primary">
          <Check className="size-3.5" strokeWidth={3} />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
