'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog';
import { toast } from '@/components/ui/Toast';
import { toApiError } from '@/lib/api/errors';
import { toastActionError } from '@/lib/api/form-errors';
import type { DeliveryMethod, OrderDetail } from '@/lib/api/types';
import { isCaptainFieldError, needsBusyConfirm } from '../captain-errors';
import { useAssignOrder } from '../hooks';
import { CaptainPicker } from './CaptainPicker';
import { DeliveryMethodField } from './DeliveryMethodField';

type Props = {
  order: OrderDetail;
  mode: 'assign' | 'reassign';
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Assign (NEW) or change the captain (CAPTAIN_WITH). Stays open on a refusal (CLAUDE.md › Errors). */
export function AssignDialog({ order, mode, open, onOpenChange }: Props) {
  const assign = useAssignOrder(order.id, mode);
  const [captainId, setCaptainId] = useState<number | null>(null);
  const [method, setMethod] = useState<DeliveryMethod | null>(null);
  const [captainError, setCaptainError] = useState<string>();
  const [busyMessage, setBusyMessage] = useState<string | null>(null);

  const reset = (next: boolean) => {
    if (!next) {
      setCaptainId(null);
      setMethod(null);
      setCaptainError(undefined);
      setBusyMessage(null);
    }
    onOpenChange(next);
  };

  const submit = (confirmBusy: boolean) => {
    if (captainId === null) {
      setCaptainError('اختر كابتناً');
      return;
    }
    assign.mutate(
      { captain_id: captainId, confirm_busy: confirmBusy, delivery_method: method ?? undefined },
      {
        onSuccess: () => {
          toast(mode === 'assign' ? 'أُسند الطلب' : 'بُدّل الكابتن', { type: 'success' });
          reset(false);
        },
        onError: (error) => {
          const apiError = toApiError(error);
          setBusyMessage(null);
          if (needsBusyConfirm(apiError)) setBusyMessage(apiError.message);
          else if (isCaptainFieldError(apiError)) setCaptainError(apiError.message);
          else if (apiError.fields.captain_id?.[0]) setCaptainError(apiError.fields.captain_id[0]);
          else toastActionError(apiError);
        },
      },
    );
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={reset}
        title={mode === 'assign' ? `إسناد الطلب #${order.number}` : `تبديل كابتن الطلب #${order.number}`}
        description={mode === 'reassign' && order.captain ? `الكابتن الحالي: ${order.captain.name}` : undefined}
        footer={
          <>
            <Button variant="outline" onClick={() => reset(false)} disabled={assign.isPending}>
              إلغاء
            </Button>
            <Button onClick={() => submit(false)} loading={assign.isPending}>
              {mode === 'assign' ? 'إسناد' : 'تبديل'}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <CaptainPicker
            value={captainId}
            onChange={(captain) => {
              setCaptainId(captain?.id ?? null);
              setCaptainError(undefined);
            }}
            error={captainError}
          />
          <DeliveryMethodField value={method} onChange={setMethod} />
        </div>
      </Dialog>

      <ConfirmDialog
        open={busyMessage !== null}
        onOpenChange={(next) => !next && setBusyMessage(null)}
        title="الكابتن مشغول"
        description={busyMessage ?? undefined}
        confirmLabel="نعم، أضف الطلب"
        loading={assign.isPending}
        onConfirm={() => submit(true)}
      />
    </>
  );
}
