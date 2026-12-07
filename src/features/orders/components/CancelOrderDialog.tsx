'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { toast } from '@/components/ui/Toast';
import { useCancelReasons } from '@/features/settings/hooks';
import { handleFormError } from '@/lib/api/form-errors';
import type { OrderDetail } from '@/lib/api/types';
import { useCancelOrder } from '../hooks';
import { cancelSchema, type CancelInput, type CancelOutput } from '../schemas';

type Props = { order: OrderDetail; open: boolean; onOpenChange: (open: boolean) => void };

/** Admin only (`actions.cancel`): a reason from the active list is required. */
export function CancelOrderDialog({ order, open, onOpenChange }: Props) {
  const formId = useId();
  const cancel = useCancelOrder(order.id);
  const reasons = useCancelReasons(true);
  const form = useForm<CancelInput, unknown, CancelOutput>({
    resolver: zodResolver(cancelSchema),
    defaultValues: { cancel_note: '' },
  });
  const { errors } = form.formState;

  const options = (reasons.data ?? []).map((reason) => ({ value: String(reason.id), label: reason.text }));

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`إلغاء الطلب #${order.number}`}
      description="الملغى لا يدخل رصيد الكابتن، ويتحرّر الكابتن إن لم يبقَ معه طلب."
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={cancel.isPending}>
            رجوع
          </Button>
          <Button variant="danger" type="submit" form={formId} loading={cancel.isPending}>
            إلغاء الطلب
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        className="flex flex-col gap-4"
        onSubmit={form.handleSubmit((values) =>
          cancel.mutate(values, {
            onSuccess: () => {
              toast('أُلغي الطلب', { type: 'success' });
              onOpenChange(false);
            },
            onError: (error) => handleFormError(error, form.setError),
          }),
        )}
      >
        <Field label="سبب الإلغاء" required error={errors.cancel_reason_id?.message}>
          <Controller
            control={form.control}
            name="cancel_reason_id"
            render={({ field }) => (
              <Select
                options={options}
                value={field.value === undefined ? null : String(field.value)}
                onChange={(value) => field.onChange(value ? Number(value) : undefined)}
                placeholder={reasons.isPending ? 'جارٍ التحميل…' : 'اختر السبب'}
              />
            )}
          />
        </Field>
        <Field label="ملاحظة" error={errors.cancel_note?.message} description="اختياري">
          <Textarea {...form.register('cancel_note')} rows={2} />
        </Field>
      </form>
    </Dialog>
  );
}
