'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Textarea } from '@/components/ui/Input';
import { NumberInput } from '@/components/ui/NumberInput';
import { toast } from '@/components/ui/Toast';
import { handleFormError } from '@/lib/api/form-errors';
import type { CaptainAccountDetail } from '@/lib/api/types';
import { formatMoney } from '@/lib/format';
import { useCreatePayment } from '../hooks';
import { paymentSchema, type PaymentFormInput, type PaymentFormOutput } from '../schemas';

type Props = { account: CaptainAccountDetail; open: boolean; onOpenChange: (open: boolean) => void };

/** Records a payment received from the captain. Defaults to the full balance (`suggested_payment`). */
export function PaymentDialog({ account, open, onOpenChange }: Props) {
  const formId = useId();
  const pay = useCreatePayment(account.captain.id);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={`دفعة من ${account.captain.name}`}
      description={`الرصيد الحالي ${formatMoney(account.balance)} ل.س. تُقفل طلباته المسلّمة حتى مع الدفعة الجزئية.`}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pay.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={pay.isPending}>
            تسجيل الدفعة
          </Button>
        </>
      }
    >
      {/* Mounted only while open: each opening is a new form with its own client_uuid. */}
      {open ? (
        <PaymentForm
          formId={formId}
          defaultAmount={account.suggested_payment}
          onSubmit={(input, setError) =>
            pay.mutate(input, {
              onSuccess: () => {
                toast('سُجّلت الدفعة', { type: 'success' });
                onOpenChange(false);
              },
              onError: (error) => handleFormError(error, setError, { PAYMENT_EXCEEDS_BALANCE: 'amount' }),
            })
          }
        />
      ) : null}
    </Dialog>
  );
}

type FormApi = ReturnType<typeof useForm<PaymentFormInput, unknown, PaymentFormOutput>>;

function PaymentForm({
  formId,
  defaultAmount,
  onSubmit,
}: {
  formId: string;
  defaultAmount: number;
  onSubmit: (input: PaymentFormOutput & { client_uuid: string }, setError: FormApi['setError']) => void;
}) {
  // Generated once when the form opens, so a double click or a retry cannot record twice.
  const [clientUuid] = useState(() => crypto.randomUUID());
  const form = useForm<PaymentFormInput, unknown, PaymentFormOutput>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { amount: defaultAmount, note: '' },
  });
  const amount = useWatch({ control: form.control, name: 'amount' });

  return (
    <form
      id={formId}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit((values) => onSubmit({ ...values, client_uuid: clientUuid }, form.setError))}
    >
      <Field
        label="المبلغ (ل.س جديدة)"
        required
        error={form.formState.errors.amount?.message}
        description={Number.isFinite(amount) ? formatMoney(amount) : undefined}
      >
        <Controller
          control={form.control}
          name="amount"
          render={({ field }) => (
            <NumberInput
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
              step={10}
              min={1}
              autoFocus
              aria-label="المبلغ"
            />
          )}
        />
      </Field>
      <Field label="ملاحظة" error={form.formState.errors.note?.message}>
        <Textarea {...form.register('note')} rows={2} placeholder="اختياري" />
      </Field>
    </form>
  );
}
