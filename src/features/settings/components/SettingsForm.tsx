'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import type { ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { FormNumberInput } from '@/components/ui/FormNumberInput';
import { Segmented } from '@/components/ui/Segmented';
import { Switch } from '@/components/ui/Switch';
import { TimePicker } from '@/components/ui/TimePicker';
import { toast } from '@/components/ui/Toast';
import { handleFormError } from '@/lib/api/form-errors';
import type { Settings, SettingsInput } from '@/lib/api/types';
import { formatDateTime, formatMoney, formatOldCurrency } from '@/lib/format';
import { useUpdateSettings } from '../hooks';
import { DISCOUNT_MODE_LABELS, OFFICE_SHARE_MODE_LABELS } from '../labels';
import { settingsSchema, type SettingsFormInput, type SettingsFormOutput } from '../schemas';

const toDefaults = (s: Settings): SettingsFormInput => ({
  office_name: s.office_name ?? '',
  office_phone: s.office_phone ?? '',
  default_fee: s.default_fee,
  default_office_share: s.default_office_share,
  office_share_mode: s.office_share_mode,
  office_share_percent: s.office_share_percent,
  discount_mode: s.discount_mode,
  discount_amount: s.discount_amount,
  discount_percent: s.discount_percent,
  max_open_orders_per_captain: s.max_open_orders_per_captain,
  work_day_start: s.work_day_start,
  invoice_show_old_currency: s.invoice_show_old_currency,
  alert_sound_enabled: s.alert_sound_enabled,
  waiting_alert_minutes: s.waiting_alert_minutes,
  late_alert_minutes: s.late_alert_minutes,
});

/** Sends only the fields the user changed: the server logs exactly what changed. */
export function SettingsForm({ settings }: { settings: Settings }) {
  const update = useUpdateSettings();
  const form = useForm<SettingsFormInput, unknown, SettingsFormOutput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: toDefaults(settings),
  });
  const { errors, dirtyFields, isDirty } = form.formState;
  const fee = useWatch({ control: form.control, name: 'default_fee' });
  const share = useWatch({ control: form.control, name: 'default_office_share' });
  const shareMode = useWatch({ control: form.control, name: 'office_share_mode' });
  const discountMode = useWatch({ control: form.control, name: 'discount_mode' });
  const discountAmount = useWatch({ control: form.control, name: 'discount_amount' });

  const submit = form.handleSubmit((values) => {
    const changed = Object.fromEntries(
      (Object.keys(values) as (keyof SettingsFormOutput)[])
        .filter((key) => dirtyFields[key])
        .map((key) => [key, values[key]]),
    ) as SettingsInput;
    // The contract asks for the discount mode and its value together.
    if (dirtyFields.discount_mode) {
      if (values.discount_mode === 'fixed') changed.discount_amount = values.discount_amount;
      if (values.discount_mode === 'percent') changed.discount_percent = values.discount_percent;
    }
    if (Object.keys(changed).length === 0) return;

    update.mutate(changed, {
      onSuccess: (saved) => {
        toast('حُفظت الإعدادات', { type: 'success' });
        form.reset(toDefaults(saved));
      },
      onError: (error) => handleFormError(error, form.setError),
    });
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <Section title="بيانات المكتب" description="تظهر على الفاتورة وفي رأس اللوحة.">
        <Field label="اسم المكتب" error={errors.office_name?.message}>
          <Input {...form.register('office_name')} />
        </Field>
        <Field label="هاتف المكتب" error={errors.office_phone?.message}>
          <Input {...form.register('office_phone')} type="tel" dir="ltr" />
        </Field>
      </Section>

      <Section title="الأجرة" description="تسري على الطلبات الجديدة فقط، وتُثبَّت على كل طلب.">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <span className="text-sm font-semibold text-foreground">طريقة حساب حصة المكتب</span>
          <Controller
            control={form.control}
            name="office_share_mode"
            render={({ field }) => (
              <Segmented
                aria-label="طريقة حساب حصة المكتب"
                value={field.value}
                onChange={field.onChange}
                className="sm:max-w-md"
                options={[
                  { value: 'fixed', label: OFFICE_SHARE_MODE_LABELS.fixed },
                  { value: 'percent', label: OFFICE_SHARE_MODE_LABELS.percent },
                ]}
              />
            )}
          />
        </div>
        <Field
          label="الأجرة الافتراضية (ل.س جديدة)"
          error={errors.default_fee?.message}
          description={Number.isFinite(fee) ? `${formatMoney(fee)} · بالقديمة ${formatOldCurrency(fee)}` : undefined}
        >
          <FormNumberInput control={form.control} name="default_fee" step={10} min={0} />
        </Field>
        {shareMode === 'percent' ? (
          <Field
            label="نسبة حصة المكتب من المطلوب (%)"
            error={errors.office_share_percent?.message}
            description="تُحسب من المطلوب (الأجرة بعد الخصم) وتُقرَّب لأقرب ليرة. يعدّلها المدير على الطلب كمبلغ."
          >
            <FormNumberInput control={form.control} name="office_share_percent" step={1} min={0} max={100} />
          </Field>
        ) : (
          <Field
            label="حصة المكتب الافتراضية (ل.س جديدة)"
            error={errors.default_office_share?.message}
            description={Number.isFinite(share) ? formatMoney(share) : undefined}
          >
            <FormNumberInput control={form.control} name="default_office_share" step={10} min={0} />
          </Field>
        )}
      </Section>

      <Section title="الخصم" description="خصم حقيقي على أجرة كل طلب جديد حتى تعيده إلى «بلا خصم». يُطبع على الفاتورة، وحصة المكتب تُحسب بعده.">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <span className="text-sm font-semibold text-foreground">نوع الخصم</span>
          <Controller
            control={form.control}
            name="discount_mode"
            render={({ field }) => (
              <Segmented
                aria-label="نوع الخصم"
                value={field.value}
                onChange={field.onChange}
                className="grid-cols-3 sm:max-w-xl"
                options={[
                  { value: 'none', label: DISCOUNT_MODE_LABELS.none },
                  { value: 'fixed', label: DISCOUNT_MODE_LABELS.fixed },
                  { value: 'percent', label: DISCOUNT_MODE_LABELS.percent },
                ]}
              />
            )}
          />
        </div>
        {discountMode === 'fixed' ? (
          <Field
            label="مبلغ الخصم (ل.س جديدة)"
            error={errors.discount_amount?.message}
            description={Number.isFinite(discountAmount) ? `${formatMoney(discountAmount)} · لا يتجاوز أجرة الطلب` : undefined}
          >
            <FormNumberInput control={form.control} name="discount_amount" step={10} min={0} />
          </Field>
        ) : null}
        {discountMode === 'percent' ? (
          <Field
            label="نسبة الخصم من الأجرة (%)"
            error={errors.discount_percent?.message}
            description="تُحسب من أجرة كل طلب وتُقرَّب لأقرب ليرة."
          >
            <FormNumberInput control={form.control} name="discount_percent" step={1} min={0} max={100} />
          </Field>
        ) : null}
      </Section>

      <Section title="التشغيل">
        <Field
          label="أقصى عدد طلبات مفتوحة للكابتن"
          error={errors.max_open_orders_per_captain?.message}
          description="من 1 إلى 5. التخفيض لا يمسّ الطلبات المسندة سابقاً."
        >
          <FormNumberInput control={form.control} name="max_open_orders_per_captain" step={1} min={1} max={5} />
        </Field>
        <Field label="بداية يوم العمل" error={errors.work_day_start?.message}>
          <Controller
            control={form.control}
            name="work_day_start"
            render={({ field }) => (
              <TimePicker value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
            )}
          />
        </Field>
      </Section>

      <Section title="التنبيهات">
        <Field label="«بالانتظار» بعد (دقيقة)" error={errors.waiting_alert_minutes?.message}>
          <FormNumberInput control={form.control} name="waiting_alert_minutes" step={1} min={1} />
        </Field>
        <Field label="«متأخر» بعد (دقيقة)" error={errors.late_alert_minutes?.message}>
          <FormNumberInput control={form.control} name="late_alert_minutes" step={1} min={1} />
        </Field>
        <Controller
          control={form.control}
          name="alert_sound_enabled"
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} label="صوت تنبيه الطلب الجديد" />
          )}
        />
        <Controller
          control={form.control}
          name="invoice_show_old_currency"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              label="إظهار المبلغ بالعملة القديمة على الفاتورة"
            />
          )}
        />
      </Section>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface/95 p-4 shadow-card backdrop-blur">
        <p className="text-xs text-muted">
          {settings.updated_at
            ? `آخر تعديل ${formatDateTime(settings.updated_at)}${settings.updated_by ? ` بواسطة ${settings.updated_by.name ?? '—'}` : ''}`
            : 'لم تُعدَّل الإعدادات بعد'}
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" disabled={!isDirty || update.isPending} onClick={() => form.reset()}>
            تراجع
          </Button>
          <Button type="submit" disabled={!isDirty} loading={update.isPending}>
            <Save className="size-4" aria-hidden />
            حفظ التغييرات
          </Button>
        </div>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader title={title} />
      <CardBody className="grid gap-5 sm:grid-cols-2">
        {description ? <p className="text-sm text-muted sm:col-span-2">{description}</p> : null}
        {children}
      </CardBody>
    </Card>
  );
}
