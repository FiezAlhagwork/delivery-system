'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Textarea } from '@/components/ui/Input';
import { NumberInput } from '@/components/ui/NumberInput';
import { Select } from '@/components/ui/Select';
import { toast } from '@/components/ui/Toast';
import { useCustomer } from '@/features/customers/hooks';
import { handleFormError } from '@/lib/api/form-errors';
import type { DeliveryMethod, OrderDetail, OrderUpdateInput } from '@/lib/api/types';
import { formatMoney } from '@/lib/format';
import { useUpdateOrder } from '../hooks';
import { editOrderSchema, type EditOrderInput, type EditOrderOutput } from '../schemas';
import { DeliveryMethodField } from './DeliveryMethodField';
import { StaleBanner, staleBy } from './StaleBanner';

type Props = { order: OrderDetail; open: boolean; onOpenChange: (open: boolean) => void };

export function EditOrderDialog({ order, open, onOpenChange }: Props) {
  const formId = useId();
  const update = useUpdateOrder(order.id);
  // Remount the form on "تحديث" so it shows the other device's version.
  const [formKey, setFormKey] = useState(0);
  const [stale, setStale] = useState<{ by: string | null } | null>(null);

  const close = (next: boolean) => {
    if (!next) setStale(null);
    onOpenChange(next);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      title={`تعديل الطلب #${order.number}`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => close(false)} disabled={update.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={update.isPending}>
            حفظ
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {stale ? (
          <StaleBanner
            by={stale.by}
            onReload={() => {
              setStale(null);
              setFormKey((k) => k + 1);
            }}
          />
        ) : null}
        <EditOrderForm
          key={`${formKey}`}
          formId={formId}
          order={order}
          update={update}
          onStale={(by) => setStale({ by })}
          onDone={() => close(false)}
        />
      </div>
    </Dialog>
  );
}

function EditOrderForm({
  formId,
  order,
  update,
  onStale,
  onDone,
}: {
  formId: string;
  order: OrderDetail;
  update: ReturnType<typeof useUpdateOrder>;
  onStale: (by: string | null) => void;
  onDone: () => void;
}) {
  const customer = useCustomer(order.customer_id, false);
  const [method, setMethod] = useState<DeliveryMethod>(order.delivery_method);

  const form = useForm<EditOrderInput, unknown, EditOrderOutput>({
    resolver: zodResolver(editOrderSchema),
    defaultValues: { body: order.body, notes: order.notes ?? '', fee: order.fee, address_id: order.address_id },
  });
  const { errors, dirtyFields } = form.formState;
  const fee = useWatch({ control: form.control, name: 'fee' });

  const addressOptions = (customer.data?.addresses ?? []).map((address) => ({
    value: String(address.id),
    label: address.label ? `${address.label}: ${address.text}` : address.text,
  }));
  // The order's own address may be hidden since; keep it choosable as it is.
  if (!addressOptions.some((option) => option.value === String(order.address_id))) {
    addressOptions.unshift({ value: String(order.address_id), label: order.address_text });
  }

  const onSubmit = (values: EditOrderOutput) => {
    // Only what changed, plus the updated_at this screen loaded (CLAUDE.md › Edit conflicts).
    const input: OrderUpdateInput = { updated_at: order.updated_at };
    if (dirtyFields.body) input.body = values.body;
    if (dirtyFields.notes) input.notes = values.notes;
    if (dirtyFields.address_id) input.address_id = values.address_id;
    if (dirtyFields.fee && order.actions.edit_fee) input.fee = values.fee;
    if (method !== order.delivery_method) input.delivery_method = method;

    if (Object.keys(input).length === 1) {
      onDone();
      return;
    }

    update.mutate(input, {
      onSuccess: ({ needsReprint }) => {
        toast(needsReprint ? 'حُفظ التعديل. تغيّر ما على الفاتورة، أعد إرسالها للكابتن.' : 'حُفظ التعديل', {
          type: 'success',
        });
        onDone();
      },
      onError: (error) => {
        const apiError = handleFormError(error, form.setError, { SHARE_GREATER_THAN_FEE: 'fee' });
        if (apiError.code === 'STALE_ORDER') onStale(staleBy(apiError.context));
      },
    });
  };

  return (
    <form id={formId} noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="نص الطلب" required error={errors.body?.message}>
        <Textarea {...form.register('body')} rows={5} />
      </Field>
      <Field label="العنوان" required error={errors.address_id?.message}>
        <Controller
          control={form.control}
          name="address_id"
          render={({ field }) => (
            <Select
              options={addressOptions}
              value={String(field.value)}
              onChange={(value) => value && field.onChange(Number(value))}
              disabled={customer.isPending}
            />
          )}
        />
      </Field>
      <Field label="ملاحظات" error={errors.notes?.message}>
        <Textarea {...form.register('notes')} rows={2} />
      </Field>
      {order.actions.edit_fee ? (
        <Field
          label="الأجرة (ل.س جديدة)"
          required
          error={errors.fee?.message}
          description={Number.isFinite(fee) ? formatMoney(fee) : undefined}
        >
<Controller
            control={form.control}
            name="fee"
            render={({ field }) => (
              <NumberInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                step={10}
                min={0}
              />
            )}
          />
        </Field>
      ) : null}
      <DeliveryMethodField value={method} onChange={setMethod} />
    </form>
  );
}
