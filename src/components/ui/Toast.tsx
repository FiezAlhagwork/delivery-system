'use client';

import { Toast as BaseToast } from '@base-ui/react/toast';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type ToastType = 'error' | 'success' | 'info';

const manager = BaseToast.createToastManager();

/** Show a toast from anywhere (hooks, query client, error handlers). */
export function toast(
  message: string,
  options: { type?: ToastType; actionLabel?: string; onAction?: () => void } = {},
) {
  const { type = 'error', actionLabel, onAction } = options;
  return manager.add({
    description: message,
    type,
    actionProps: actionLabel && onAction ? { children: actionLabel, onClick: onAction } : undefined,
  });
}

const typeClass: Record<string, string> = {
  error: 'border-danger',
  success: 'border-success',
  info: 'border-primary',
};

function ToastList() {
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((t) => (
    <BaseToast.Root
      key={t.id}
      toast={t}
      className={cn(
        'flex w-80 items-start gap-3 rounded-md border-s-4 bg-surface p-3 shadow-pop',
        typeClass[t.type ?? 'info'],
      )}
    >
      <BaseToast.Content className="flex flex-1 flex-col gap-2">
        <BaseToast.Description className="text-sm text-foreground" />
        {t.actionProps ? (
          <BaseToast.Action className="self-start text-sm font-semibold text-foreground underline underline-offset-4" />
        ) : null}
      </BaseToast.Content>
      <BaseToast.Close aria-label="إغلاق" className="text-muted hover:text-foreground">
        <X className="size-4" />
      </BaseToast.Close>
    </BaseToast.Root>
  ));
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <BaseToast.Provider toastManager={manager} limit={4}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="fixed bottom-4 end-4 z-50 flex flex-col gap-2">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}
