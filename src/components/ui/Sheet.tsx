'use client';

import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Accessible name (visually hidden). */
  title: string;
  className?: string;
  children: ReactNode;
};

/** Side drawer that slides in from the start edge (right in RTL). */
export function Sheet({ open, onOpenChange, title, className, children }: SheetProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={(v) => onOpenChange(v)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-40 bg-overlay transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <BaseDialog.Popup
          className={cn(
            'fixed inset-y-0 start-0 z-50 flex max-w-[85vw] flex-col shadow-pop outline-none transition-transform duration-200 data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full ltr:data-[ending-style]:-translate-x-full ltr:data-[starting-style]:-translate-x-full',
            className,
          )}
        >
          <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
