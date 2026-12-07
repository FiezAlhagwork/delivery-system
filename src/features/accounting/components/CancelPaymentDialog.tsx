'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Textarea } from '@/components/ui/Input';
import { toast } from '@/components/ui/Toast';
import { handleFormError } from '@/lib/api/form-errors';
import type { Payment } from '@/lib/api/types';
import { formatDateTime, formatMoney } from '@/lib/format';
import { useCancelLastPayment } from '../hooks';
import { cancelPaymentSchema, type CancelPaymentValues } from '../schemas';

type Props = { captainId: number; payment: Payment; open: boolean; onOpenChange: (open: boolean) => void };

/**
 * Cancels the last active payment (the one on screen). Its orders unlock and the balance returns.
 * PAYMENT_NOT_LAST / NO_PAYMENT_TO_CANCEL: someone changed it meanwhile → toast, close, refetch.
 */
export function CancelPaymentDialog({ captainId, payment, open, onOpenChange }: Props) {
  const formId = useId();
  const cancel = useCancelLastPayment(captainId);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title="إلغاء آخر دفعة"
      description={`${formatMoney(payment.amount)} ل.س، ${formatDateTime(payment.paid_at)}. تنفتح الطلبات التي أقفلتها ويرجع المبلغ للرصيد.`}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={cancel.isPending}>
            رجوع
          </Button>
          <Button type="submit" form={formId} variant="danger" loading={cancel.isPending}>
            إلغاء الدفعة
          </Button>
        </>
      }
    >
      {open ? (
        <CancelForm
          formId={formId}
          onSubmit={({ reason }, setError) =>
            cancel.mutate(
              { payment_id: payment.id, reason },
              {
                onSuccess: () => {
                  toast('أُلغيت الدفعة', { type: 'success' });
                  onOpenChange(false);
                },
                onError: (error) => {
                  if (handleFormError(error, setError).status === 409) onOpenChange(false);
                },
              },
            )
          }
        />
      ) : null}
    </Dialog>
  );
}

type FormApi = ReturnType<typeof useForm<CancelPaymentValues>>;

function CancelForm({
  formId,
  onSubmit,
}: {
  formId: string;
  onSubmit: (values: CancelPaymentValues, setError: FormApi['setError']) => void;
}) {
  const form = useForm<CancelPaymentValues>({
    resolver: zodResolver(cancelPaymentSchema),
    defaultValues: { reason: '' },
  });

  return (
    <form id={formId} noValidate onSubmit={form.handleSubmit((values) => onSubmit(values, form.setError))}>
      <Field label="سبب الإلغاء" required error={form.formState.errors.reason?.message}>
        <Textarea {...form.register('reason')} rows={3} autoFocus />
      </Field>
    </form>
  );
}
