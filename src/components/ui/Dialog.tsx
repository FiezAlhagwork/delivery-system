'use client';

import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Button, type ButtonVariant } from './Button';

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Footer actions (buttons). */
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  children?: ReactNode;
};

const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-3xl' } as const;

/** Controlled dialog. Stays open on server errors (e.g. CAPTAIN_FULL) because the caller owns `open`. */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  size = 'md',
  children,
}: DialogProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={(v) => onOpenChange(v)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-40 bg-overlay transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <BaseDialog.Popup
          className={cn(
            'fixed inset-0 z-50 m-auto flex h-fit max-h-[90vh] w-[calc(100%-2rem)] flex-col rounded-lg bg-surface shadow-pop transition-all data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0',
            widths[size],
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border p-4">
            <div className="flex flex-col gap-1">
              <BaseDialog.Title className="text-lg font-bold text-foreground">{title}</BaseDialog.Title>
              {description ? (
                <BaseDialog.Description className="text-sm text-muted">{description}</BaseDialog.Description>
              ) : null}
            </div>
            <BaseDialog.Close
              aria-label="إغلاق"
              className="rounded-sm p-1 text-muted hover:bg-surface-muted hover:text-foreground"
            >
              <X className="size-5" />
            </BaseDialog.Close>
          </div>
          {children ? <div className="overflow-y-auto p-4">{children}</div> : null}
          {footer ? (
            <div className="flex items-center justify-end gap-2 border-t border-border p-4">{footer}</div>
          ) : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

type FormDialogProps = Omit<DialogProps, 'footer'> & {
  /** The `id` of the <form> inside, so the footer's submit button can sit outside it. */
  formId: string;
  pending: boolean;
  submitLabel?: string;
  submitVariant?: Extract<ButtonVariant, 'primary' | 'danger'>;
  cancelLabel?: string;
};

/** A dialog around a form: cancel + submit in the footer, both locked while the request runs. */
export function FormDialog({
  formId,
  pending,
  submitLabel = 'حفظ',
  submitVariant = 'primary',
  cancelLabel = 'إلغاء',
  ...props
}: FormDialogProps) {
  return (
    <Dialog
      {...props}
      footer={
        <>
          <Button variant="outline" onClick={() => props.onOpenChange(false)} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button type="submit" form={formId} variant={submitVariant} loading={pending}>
            {submitLabel}
          </Button>
        </>
      }
    />
  );
}

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: Extract<ButtonVariant, 'primary' | 'danger'>;
  loading?: boolean;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'تأكيد',
  cancelLabel = 'إلغاء',
  variant = 'primary',
  loading,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
