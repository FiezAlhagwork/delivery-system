'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { BackLink } from '@/components/layout/BackLink';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, Skeleton } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { FormNumberInput } from '@/components/ui/FormNumberInput';
import { Textarea } from '@/components/ui/Input';
import { RetryButton } from '@/components/ui/QueryState';
import { toast } from '@/components/ui/Toast';
import { usePublicSettings } from '@/features/settings/hooks';
import { toApiError } from '@/lib/api/errors';
import { handleFormError, toastActionError } from '@/lib/api/form-errors';
import type { CaptainWithStatus, DeliveryMethod } from '@/lib/api/types';
import { formatMoney, formatOldCurrency } from '@/lib/format';
import { isCaptainFieldError, needsBusyConfirm } from '../captain-errors';
import { CaptainPicker } from '../components/CaptainPicker';
import { CustomerSection } from '../components/CustomerSection';
import { DeliveryMethodField } from '../components/DeliveryMethodField';
import { useCreateOrder } from '../hooks';
import { orderSchema, type OrderFormInput, type OrderFormOutput } from '../schemas';
import { useCustomerStep } from '../use-customer-step';

/** Fields the order form shows errors under; a 422 on any other field becomes a toast. */
const FORM_FIELDS = new Set(['body', 'notes', 'fee']);

export function NewOrderScreen() {
  const settings = usePublicSettings();

  return (
    <PageShell>
      <BackLink href="/orders" label="كل الطلبات" />

      {settings.isPending ? (
        <Skeleton className="h-96" />
      ) : settings.isError ? (
        <Card>
          <CardBody className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted">تعذّر تحميل الأجرة الافتراضية.</span>
            <RetryButton onRetry={settings.refetch} />
          </CardBody>
        </Card>
      ) : (
        <NewOrderForm defaultFee={settings.data.default_fee} />
      )}
    </PageShell>
  );
}

function NewOrderForm({ defaultFee }: { defaultFee: number }) {
  const router = useRouter();
  // Generated once when the form opens; retries and double clicks reuse it (CLAUDE.md › Create requests).
  const [clientUuid] = useState(() => crypto.randomUUID());

  const customerStep = useCustomerStep();
  const [captain, setCaptain] = useState<CaptainWithStatus | null>(null);
  const [captainError, setCaptainError] = useState<string>();
  const [method, setMethod] = useState<DeliveryMethod | null>(null);
  const [busy, setBusy] = useState<{ message: string; values: OrderFormOutput } | null>(null);

  const createOrder = useCreateOrder();

  const form = useForm<OrderFormInput, unknown, OrderFormOutput>({
    resolver: zodResolver(orderSchema),
    defaultValues: { body: '', notes: '', fee: defaultFee },
  });
  const fee = useWatch({ control: form.control, name: 'fee' });
  const { errors } = form.formState;

  const submit = async (values: OrderFormOutput, confirmBusy = false) => {
    setBusy(null);
    const target = await customerStep.ensure();
    if (!target) return;

    createOrder.mutate(
      {
        client_uuid: clientUuid,
        customer_id: target.customerId,
        address_id: target.addressId,
        body: values.body,
        notes: values.notes,
        fee: values.fee !== defaultFee ? values.fee : undefined,
        captain_id: captain?.id ?? null,
        confirm_busy: confirmBusy,
        delivery_method: captain && method ? method : undefined,
      },
      {
        onSuccess: (order) => {
          // With a captain the next step is the invoice (print / WhatsApp), on the order page.
          // Without one it just waits in the queue: back to the dashboard for the next call.
          if (captain) {
            toast(`حُفظ الطلب #${order.number}`, { type: 'success' });
            router.push(`/orders/${order.id}`);
          } else {
            toast(`حُفظ الطلب #${order.number} بقائمة الانتظار`, {
              type: 'success',
              actionLabel: 'عرض الطلب',
              onAction: () => router.push(`/orders/${order.id}`),
            });
            router.push('/');
          }
        },
        onError: (error) => {
          const apiError = toApiError(error);
          if (needsBusyConfirm(apiError)) setBusy({ message: apiError.message, values });
          else if (isCaptainFieldError(apiError)) setCaptainError(apiError.message);
          else if (apiError.fields.captain_id?.[0]) setCaptainError(apiError.fields.captain_id[0]);
          else if (apiError.fields.address_id?.[0]) customerStep.setAddressError(apiError.fields.address_id[0]);
          else if (apiError.status === 422 && !Object.keys(apiError.fields).some((f) => FORM_FIELDS.has(f)))
            // A field this form does not show (e.g. delivery_method): never fail silently.
            toast(apiError.message);
          else handleFormError(error, form.setError, { SHARE_GREATER_THAN_FEE: 'fee' });
        },
      },
    );
  };

  const saving = createOrder.isPending || customerStep.saving;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(
        (values) => void submit(values),
        () => toast('تحقق من الحقول المعلّمة بالأحمر'),
      )}
      className="grid items-start gap-6 lg:grid-cols-3"
    >
      <div className="flex flex-col gap-6 lg:col-span-2">
        <CustomerSection step={customerStep} />

        {/* 2. Order */}
        <Card>
          <CardHeader title="2. الطلب" />
          <CardBody className="flex flex-col gap-4">
            <Field label="نص الطلب" required error={errors.body?.message}>
              <Textarea {...form.register('body')} rows={6} placeholder={'- 2 كيلو بندورة\n- ربطة خبز'} />
            </Field>
            <Field label="ملاحظات" error={errors.notes?.message} description="اختياري">
              <Textarea {...form.register('notes')} rows={2} />
            </Field>
            <Field
              label="الأجرة (ل.س جديدة)"
              required
              error={errors.fee?.message}
              description={
                Number.isFinite(fee)
                  ? `${formatMoney(fee)} · بالقديمة ${formatOldCurrency(fee)}${fee !== defaultFee ? ' · معدّلة عن الافتراضية' : ''}`
                  : undefined
              }
            >
              <FormNumberInput control={form.control} name="fee" step={10} min={0} />
            </Field>
          </CardBody>
        </Card>
      </div>

      {/* 3. Captain */}
      <div className="flex flex-col gap-6 lg:sticky lg:top-20">
        <Card>
          <CardHeader title="3. الكابتن" />
          <CardBody className="flex flex-col gap-5">
            <div className="max-h-96 overflow-y-auto">
              <CaptainPicker
                allowNone
                value={captain?.id ?? null}
                onChange={(next) => {
                  setCaptain(next);
                  setCaptainError(undefined);
                }}
                error={captainError}
              />
            </div>
            {captain ? <DeliveryMethodField value={method} onChange={setMethod} /> : null}
          </CardBody>
        </Card>
        <Button type="submit" size="lg" loading={saving}>
          حفظ الطلب
        </Button>
      </div>

      <ConfirmDialog
        open={busy !== null}
        onOpenChange={(next) => !next && setBusy(null)}
        title="الكابتن مشغول"
        description={busy?.message}
        confirmLabel="نعم، أضف الطلب"
        loading={createOrder.isPending}
        onConfirm={() => busy && void submit(busy.values, true).catch(toastActionError)}
      />
    </form>
  );
}
