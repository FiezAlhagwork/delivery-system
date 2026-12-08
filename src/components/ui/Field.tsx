'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type FieldProps = {
  label: string;
  /** Error message (from zod or applyFieldErrors). Marks the field invalid. */
  error?: string;
  description?: string;
  required?: boolean;
  /** Small action on the label row, e.g. a "forgot password" link. */
  labelAction?: ReactNode;
  className?: string;
  /** The control: <Input />, <Textarea />, <Select />... */
  children: ReactNode;
};

/** Label + control + description + error. Wire controls with react-hook-form `register` or `Controller`. */
export function Field({ label, error, description, required, labelAction, className, children }: FieldProps) {
  return (
    <BaseField.Root invalid={Boolean(error)} className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between gap-2">
        <BaseField.Label className="text-sm font-semibold text-foreground">
          {label}
          {required ? <span className="ms-0.5 text-danger">*</span> : null}
        </BaseField.Label>
        {labelAction}
      </div>
      {children}
      {description && !error ? (
        <BaseField.Description className="text-xs text-muted">{description}</BaseField.Description>
      ) : null}
      {error ? (
        <BaseField.Error match className="flex items-center gap-1.5 text-xs font-medium text-danger">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden />
          {error}
        </BaseField.Error>
      ) : null}
    </BaseField.Root>
  );
}
