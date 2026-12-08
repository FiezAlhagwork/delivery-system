'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { Input as BaseInput } from '@base-ui/react/input';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Frame states shared by Input and Textarea: hover, focus ring, invalid, disabled. */
const frame = cn(
  'group/input flex w-full overflow-hidden rounded-lg border border-border bg-input text-sm text-foreground shadow-input transition-[border-color,box-shadow]',
  'hover:border-border-strong',
  'focus-within:border-foreground focus-within:ring-3 focus-within:ring-ring focus-within:hover:border-foreground',
  'has-[[data-invalid]]:border-danger has-[[aria-invalid=true]]:border-danger',
  'has-[[data-invalid]]:focus-within:ring-ring-danger has-[[aria-invalid=true]]:focus-within:ring-ring-danger',
  'has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-muted has-[:disabled]:shadow-none',
);

const control =
  'min-w-0 flex-1 rounded-[inherit] bg-transparent text-foreground placeholder:text-muted focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed';

type InputProps = ComponentProps<typeof BaseInput> & {
  /** Icon at the start of the field (Lucide, size-4). */
  startIcon?: ReactNode;
  /** Content at the end of the field (e.g. a toggle button). */
  endSlot?: ReactNode;
  /** Classes for the frame. Use inputClassName for the <input> itself. */
  className?: string;
  inputClassName?: string;
};

/**
 * Text field. The frame owns the border and ring, so an `dir="ltr"` input (email, phone)
 * never moves the icon or the padding.
 */
export function Input({ startIcon, endSlot, className, inputClassName, ...props }: InputProps) {
  // Emails and passwords are not words: no spellcheck underline, no auto-capital.
  const isCredential = props.type === 'email' || props.type === 'password';
  return (
    <div className={cn(frame, 'h-11 items-center', className)}>
      {startIcon ? (
        <span className="flex shrink-0 items-center ps-3 text-muted transition-colors group-focus-within/input:text-foreground [&_svg]:size-4">
          {startIcon}
        </span>
      ) : null}
      <BaseInput
        className={cn(
          control,
          'h-full px-3',
          // An ltr value (email, phone) in the rtl page: keep it next to the start icon.
          props.dir === 'ltr' && 'text-end',
          inputClassName,
        )}
        spellCheck={isCredential ? false : undefined}
        autoCapitalize={isCredential ? 'none' : undefined}
        {...props}
      />
      {endSlot ? <span className="flex shrink-0 items-center self-stretch">{endSlot}</span> : null}
    </div>
  );
}

/** Multi-line text field. Rendered as the Field's control, so the Field label names it. */
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <div className={cn(frame, className)}>
      <BaseField.Control render={<textarea {...props} />} className={cn(control, 'min-h-24 resize-y px-3 py-2.5')} />
    </div>
  );
}
