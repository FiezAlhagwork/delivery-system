'use client';

import { Ban, CheckCircle2, Coins, Pencil, RotateCcw, Truck, UserMinus, UserRoundCog } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { toast } from '@/components/ui/Toast';
import { toastActionError } from '@/lib/api/form-errors';
import type { OrderDetail } from '@/lib/api/types';
import { useDeliverOrder, useReopenOrder, useUnassignOrder } from '../hooks';
import { AssignDialog } from './AssignDialog';
import { CancelOrderDialog } from './CancelOrderDialog';
import { EditOrderDialog } from './EditOrderDialog';
import { OfficeShareDialog } from './OfficeShareDialog';

type Open = 'assign' | 'reassign' | 'edit' | 'share' | 'cancel' | 'unassign' | 'deliver' | 'reopen' | null;

/**
 * Buttons come from the server's `actions` only (CLAUDE.md › Auth: action level).
 * Print, PDF and WhatsApp live in `invoice/InvoiceActions`.
 */
export function OrderActions({ order }: { order: OrderDetail }) {
  const router = useRouter();
  const [open, setOpen] = useState<Open>(null);
  const a = order.actions;
  const unassign = useUnassignOrder(order.id);
  const deliver = useDeliverOrder(order.id);
  const reopen = useReopenOrder(order.id);

  const onChange = (next: boolean) => !next && setOpen(null);
  const run = (mutation: typeof deliver, success: string) =>
    mutation.mutate(undefined, {
      onSuccess: () => toast(success, { type: 'success' }),
      onError: toastActionError,
      onSettled: () => setOpen(null),
    });

  const hasAny = a.assign || a.reassign || a.unassign || a.deliver || a.edit || a.edit_share || a.cancel || a.reopen;
  if (!hasAny) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {a.deliver ? (
        <Button onClick={() => setOpen('deliver')}>
          <CheckCircle2 className="size-4" aria-hidden />
          تم التوصيل
        </Button>
      ) : null}
      {a.assign ? (
        <Button onClick={() => setOpen('assign')}>
          <Truck className="size-4" aria-hidden />
          إسناد لكابتن
        </Button>
      ) : null}
      {a.reassign ? (
        <Button variant="outline" onClick={() => setOpen('reassign')}>
          <UserRoundCog className="size-4" aria-hidden />
          تبديل الكابتن
        </Button>
      ) : null}
      {a.unassign ? (
        <Button variant="outline" onClick={() => setOpen('unassign')}>
          <UserMinus className="size-4" aria-hidden />
          سحب الكابتن
        </Button>
      ) : null}
      {a.edit ? (
        <Button variant="outline" onClick={() => setOpen('edit')}>
          <Pencil className="size-4" aria-hidden />
          تعديل
        </Button>
      ) : null}
      {a.edit_share ? (
        <Button variant="outline" onClick={() => setOpen('share')}>
          <Coins className="size-4" aria-hidden />
          حصة المكتب
        </Button>
      ) : null}
      {a.reopen ? (
        <Button variant="outline" onClick={() => setOpen('reopen')}>
          <RotateCcw className="size-4" aria-hidden />
          إعادة فتح
        </Button>
      ) : null}
      {a.cancel ? (
        <Button variant="ghost" className="text-danger" onClick={() => setOpen('cancel')}>
          <Ban className="size-4" aria-hidden />
          إلغاء الطلب
        </Button>
      ) : null}

      {a.assign ? <AssignDialog order={order} mode="assign" open={open === 'assign'} onOpenChange={onChange} /> : null}
      {a.reassign ? (
        <AssignDialog order={order} mode="reassign" open={open === 'reassign'} onOpenChange={onChange} />
      ) : null}
      {a.edit ? <EditOrderDialog order={order} open={open === 'edit'} onOpenChange={onChange} /> : null}
      {a.edit_share ? <OfficeShareDialog order={order} open={open === 'share'} onOpenChange={onChange} /> : null}
      {a.cancel ? <CancelOrderDialog order={order} open={open === 'cancel'} onOpenChange={onChange} /> : null}

      <ConfirmDialog
        open={open === 'deliver'}
        onOpenChange={onChange}
        title={`تم توصيل الطلب #${order.number}؟`}
        description="يُغلق الطلب وتدخل حصة المكتب في رصيد الكابتن."
        confirmLabel="تم التوصيل"
        loading={deliver.isPending}
        onConfirm={() =>
          deliver.mutate(undefined, {
            // The order is closed: nothing left to do on it, back to the dashboard.
            onSuccess: () => {
              toast(`أُغلق الطلب #${order.number}`, { type: 'success' });
              router.push('/');
            },
            onError: toastActionError,
            onSettled: () => setOpen(null),
          })
        }
      />
      <ConfirmDialog
        open={open === 'unassign'}
        onOpenChange={onChange}
        title="سحب الكابتن؟"
        description="يرجع الطلب لقائمة الانتظار بلا كابتن."
        confirmLabel="سحب"
        variant="danger"
        loading={unassign.isPending}
        onConfirm={() => run(unassign, 'رجع الطلب لقائمة الانتظار')}
      />
      <ConfirmDialog
        open={open === 'reopen'}
        onOpenChange={onChange}
        title={`إعادة فتح الطلب #${order.number}؟`}
        description="يرجع «مع الكابتن» نفسه، ويخرج من رصيده حتى يُوصل من جديد."
        confirmLabel="إعادة فتح"
        loading={reopen.isPending}
        onConfirm={() => run(reopen, 'أُعيد فتح الطلب')}
      />
    </div>
  );
}
