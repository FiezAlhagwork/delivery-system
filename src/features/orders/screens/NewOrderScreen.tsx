'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, MapPin, Phone, Plus, Search, UserPlus, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, Skeleton } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input, Textarea } from '@/components/ui/Input';
import { NumberInput } from '@/components/ui/NumberInput';
import { toast } from '@/components/ui/Toast';
import { AddressFormDialog } from '@/features/customers/components/AddressFormDialog';
import { useCreateCustomerWithAddress, useCustomerLookup } from '@/features/customers/hooks';
import { usePublicSettings } from '@/features/settings/hooks';
import { toApiError } from '@/lib/api/errors';
import { handleFormError, toastActionError } from '@/lib/api/form-errors';
import type { CaptainWithStatus, CustomerDetail, DeliveryMethod } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatDateTime, formatMoney, formatOldCurrency } from '@/lib/format';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { mobileField } from '@/lib/validation';
import { isCaptainFieldError, needsBusyConfirm } from '../captain-errors';
import { CaptainPicker } from '../components/CaptainPicker';
import { DeliveryMethodField } from '../components/DeliveryMethodField';
import { useCreateOrder } from '../hooks';
import {
  newCustomerSchema,
  orderSchema,
  type NewCustomerValues,
  type OrderFormInput,
  type OrderFormOutput,
} from '../schemas';

/** Fields the order form shows errors under; a 422 on any other field becomes a toast. */
const FORM_FIELDS = new Set(['body', 'notes', 'fee']);
const CUSTOMER_SECTION_ID = 'new-order-customer';

export function NewOrderScreen() {
  const settings = usePublicSettings();

  return (
    <PageShell>
      <Button variant="ghost" size="sm" className="self-start" nativeButton={false} render={<Link href="/orders" />}>
        <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
        كل الطلبات
      </Button>
      {settings.isPending ? (
        <Skeleton className="h-96" />
      ) : settings.isError ? (
        <Card>
          <CardBody className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted">تعذّر تحميل الأجرة الافتراضية.</span>
            <Button variant="outline" onClick={() => void settings.refetch()}>
              إعادة المحاولة
            </Button>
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

  const [mobileText, setMobileText] = useState('');
  const [mobileError, setMobileError] = useState<string>();
  // The lookup runs by itself once a complete mobile is typed (and stays on "بحث" too).
  const typed = mobileField.safeParse(useDebouncedValue(mobileText));
  const mobile = typed.success ? typed.data : null;
  const lookup = useCustomerLookup(mobile);
  const customer = lookup.data;

  const [chosenAddressId, setChosenAddressId] = useState<number | null>(null);
  const addressId = chosenAddressId ?? customer?.addresses[0]?.id ?? null;
  const [addressError, setAddressError] = useState<string>();

  const [captain, setCaptain] = useState<CaptainWithStatus | null>(null);
  const [captainError, setCaptainError] = useState<string>();
  const [method, setMethod] = useState<DeliveryMethod | null>(null);
  const [busy, setBusy] = useState<{ message: string; values: OrderFormOutput } | null>(null);

  // The submit button sits by the captain list, far below the customer: show why a save stopped.
  const showCustomer = (message: string) => {
    toast(message);
    document.getElementById(CUSTOMER_SECTION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const createOrder = useCreateOrder();
  const createCustomer = useCreateCustomerWithAddress();

  const form = useForm<OrderFormInput, unknown, OrderFormOutput>({
    resolver: zodResolver(orderSchema),
    defaultValues: { body: '', notes: '', fee: defaultFee },
  });
  const newCustomer = useForm<NewCustomerValues>({
    resolver: zodResolver(newCustomerSchema),
    defaultValues: { name: '', address: '' },
  });
  const fee = useWatch({ control: form.control, name: 'fee' });
  const { errors } = form.formState;

  const findCustomer = () => {
    const parsed = mobileField.safeParse(mobileText);
    if (!parsed.success) {
      setMobileError(parsed.error.issues[0]?.message);
      return;
    }
    setMobileError(undefined);
    if (parsed.data === mobile) void lookup.refetch();
  };

  /** A new customer is saved first (customer + address); a failed order then keeps them. */
  const ensureCustomer = async (): Promise<{ customerId: number; addressId: number } | null> => {
    if (customer) {
      if (addressId === null) {
        setAddressError('اختر عنواناً أو أضف عنواناً جديداً');
        showCustomer('اختر عنواناً للزبون أولاً');
        return null;
      }
      return { customerId: customer.id, addressId };
    }
    if (!lookup.isNotFound || mobile === null) {
      const message = lookup.isFetching ? 'جارٍ البحث عن الزبون، لحظة' : 'اكتب رقم موبايل الزبون كاملاً أولاً';
      setMobileError(message);
      showCustomer(message);
      return null;
    }
    if (!(await newCustomer.trigger())) {
      showCustomer('أكمل اسم الزبون الجديد وعنوانه');
      return null;
    }
    const values = newCustomer.getValues();
    try {
      const created = await createCustomer.mutateAsync({
        customer: { name: values.name, mobile },
        address: { text: values.address },
      });
      setChosenAddressId(created.address.id);
      return { customerId: created.customer.id, addressId: created.address.id };
    } catch (error) {
      handleFormError(error, newCustomer.setError);
      return null;
    }
  };

  const submit = async (values: OrderFormOutput, confirmBusy = false) => {
    setBusy(null);
    const target = await ensureCustomer();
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
          else if (apiError.fields.address_id?.[0]) setAddressError(apiError.fields.address_id[0]);
          else if (apiError.status === 422 && !Object.keys(apiError.fields).some((f) => FORM_FIELDS.has(f)))
            // A field this form does not show (e.g. delivery_method): never fail silently.
            toast(apiError.message);
          else handleFormError(error, form.setError, { SHARE_GREATER_THAN_FEE: 'fee' });
        },
      },
    );
  };

  const saving = createOrder.isPending || createCustomer.isPending;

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
        {/* 1. Customer */}
        <Card id={CUSTOMER_SECTION_ID}>
          <CardHeader title="1. الزبون" />
          <CardBody className="flex flex-col gap-4">
            <Field label="رقم الموبايل" required error={mobileError}>
              <div className="flex gap-2">
                <Input
                  value={mobileText}
                  onChange={(e) => {
                    setMobileText(e.target.value);
                    setMobileError(undefined);
                    setChosenAddressId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      findCustomer();
                    }
                  }}
                  placeholder="0944123456"
                  inputMode="tel"
                  dir="ltr"
                  startIcon={<Phone />}
                  autoFocus
                />
                <Button type="button" variant="secondary" onClick={findCustomer} loading={lookup.isFetching}>
                  <Search className="size-4" aria-hidden />
                  بحث
                </Button>
              </div>
            </Field>

            {customer ? (
              <ExistingCustomer
                customer={customer}
                addressId={addressId}
                onAddressChange={(id) => {
                  setChosenAddressId(id);
                  setAddressError(undefined);
                }}
                error={addressError}
              />
            ) : lookup.isNotFound ? (
              <div className="flex flex-col gap-4 rounded-lg border border-dashed border-border-strong p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <UserPlus className="size-4" aria-hidden />
                  زبون جديد، أدخل اسمه وعنوانه
                </p>
                <Field label="الاسم" required error={newCustomer.formState.errors.name?.message}>
                  <Input {...newCustomer.register('name')} autoComplete="off" />
                </Field>
                <Field label="العنوان" required error={newCustomer.formState.errors.address?.message}>
                  <Textarea {...newCustomer.register('address')} rows={2} placeholder="الحي، الشارع، البناء، الطابق" />
                </Field>
              </div>
            ) : lookup.isError ? (
              <p className="text-sm text-danger">{toApiError(lookup.error).message}</p>
            ) : null}
          </CardBody>
        </Card>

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

function ExistingCustomer({
  customer,
  addressId,
  onAddressChange,
  error,
}: {
  customer: CustomerDetail;
  addressId: number | null;
  onAddressChange: (id: number) => void;
  error?: string;
}) {
  const [adding, setAdding] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 rounded-lg bg-surface-muted px-3 py-2.5">
        <UserRound className="size-5 text-muted" aria-hidden />
        <div className="flex flex-col">
          <Link href={`/customers/${customer.id}`} className="font-semibold underline-offset-4 hover:underline">
            {customer.name}
          </Link>
          <span className="text-xs text-muted">{customer.orders_count} طلب سابق</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">العنوان</span>
        <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden />
          عنوان جديد
        </Button>
      </div>
      {customer.addresses.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
          لا يوجد عناوين، أضف عنواناً.
        </p>
      ) : (
        <div role="radiogroup" aria-label="العنوان" className="grid gap-2 md:grid-cols-2">
          {customer.addresses.map((address) => {
            const checked = address.id === addressId;
            return (
              <button
                key={address.id}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => onAddressChange(address.id)}
                className={cn(
                  'flex items-start gap-3 rounded-lg border p-3 text-start text-sm transition-colors',
                  checked
                    ? 'border-secondary bg-secondary text-secondary-foreground shadow-card [&_.text-foreground]:text-secondary-foreground [&_.text-muted]:text-sidebar-muted'
                    : 'border-border bg-surface hover:border-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-md',
                    checked ? 'bg-primary text-primary-foreground' : 'bg-primary-soft',
                  )}
                >
                  <MapPin className="size-4" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-semibold">
                    {address.label ?? 'عنوان'}
                    {address.area ? <span className="font-normal text-muted"> · {address.area.name}</span> : null}
                  </span>
                  <span className="text-foreground">{address.text}</span>
                  <span className="text-xs text-muted">
                    {address.last_used_at ? `آخر استخدام ${formatDateTime(address.last_used_at)}` : 'لم يُستخدم بعد'}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      {error ? <p className="text-xs font-medium text-danger">{error}</p> : null}
      <AddressFormDialog customerId={customer.id} open={adding} onOpenChange={setAdding} />
    </div>
  );
}
