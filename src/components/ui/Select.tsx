'use client';

import { Select as BaseSelect } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export type SelectOption<V extends string = string> = { value: V; label: string };

type SelectProps<V extends string> = {
  options: SelectOption<V>[];
  value: V | null;
  onChange: (value: V | null) => void;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  className?: string;
};

export function Select<V extends string>({
  options,
  value,
  onChange,
  placeholder = 'اختر',
  disabled,
  name,
  className,
}: SelectProps<V>) {
  return (
    <BaseSelect.Root
      items={options}
      value={value}
      onValueChange={(v) => onChange(v)}
      disabled={disabled}
      name={name}
    >
      <BaseSelect.Trigger
        className={cn(
          'flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-border bg-input px-3 text-sm text-foreground shadow-input transition-[border-color,box-shadow] hover:border-border-strong focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none data-[popup-open]:border-foreground data-[popup-open]:ring-3 data-[popup-open]:ring-ring data-[disabled]:cursor-not-allowed data-[disabled]:bg-surface-muted data-[invalid]:border-danger',
          className,
        )}
      >
        <BaseSelect.Value placeholder={placeholder} className="truncate data-[placeholder]:text-muted" />
        <BaseSelect.Icon>
          <ChevronDown className="size-4 text-muted" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50">
          <BaseSelect.Popup className="max-h-72 min-w-(--anchor-width) overflow-y-auto rounded-md border border-border bg-surface p-1 shadow-pop">
            <BaseSelect.List>
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  className="flex cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[highlighted]:bg-surface-muted"
                >
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator>
                    <Check className="size-4" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
