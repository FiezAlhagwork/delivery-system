'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import type { ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { NumberInput } from '@/components/ui/NumberInput';
import { Switch } from '@/components/ui/Switch';
import { TimePicker } from '@/components/ui/TimePicker';
import { toast } from '@/components/ui/Toast';
import { handleFormError } from '@/lib/api/form-errors';
import type { Settings, SettingsInput } from '@/lib/api/types';
import { formatDateTime, formatMoney, formatOldCurrency } from '@/lib/format';
import { useUpdateSettings } from '../hooks';
import { settingsSchema, type SettingsFormInput, type SettingsFormOutput } from '../schemas';

const toDefaults = (s: Settings): SettingsFormInput => ({
  office_name: s.office_name ?? '',
  office_phone: s.office_phone ?? '',
  default_fee: s.default_fee,
  default_office_share: s.default_office_share,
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

  const submit = form.handleSubmit((values) => {
    const changed = Object.fromEntries(
      (Object.keys(values) as (keyof SettingsFormOutput)[])
        .filter((key) => dirtyFields[key])
        .map((key) => [key, values[key]]),
    ) as SettingsInput;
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
        <Field
          label="الأجرة الافتراضية (ل.س جديدة)"
          error={errors.default_fee?.message}
          description={Number.isFinite(fee) ? `${formatMoney(fee)} · بالقديمة ${formatOldCurrency(fee)}` : undefined}
        >
<Controller
            control={form.control}
            name="default_fee"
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
        <Field
          label="حصة المكتب الافتراضية (ل.س جديدة)"
          error={errors.default_office_share?.message}
          description={Number.isFinite(share) ? formatMoney(share) : undefined}
        >
<Controller
            control={form.control}
            name="default_office_share"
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
      </Section>

      <Section title="التشغيل">
        <Field
          label="أقصى عدد طلبات مفتوحة للكابتن"
          error={errors.max_open_orders_per_captain?.message}
          description="من 1 إلى 5. التخفيض لا يمسّ الطلبات المسندة سابقاً."
        >
<Controller
            control={form.control}
            name="max_open_orders_per_captain"
            render={({ field }) => (
              <NumberInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                step={1}
                min={1}
                max={5}
              />
            )}
          />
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
<Controller
            control={form.control}
            name="waiting_alert_minutes"
            render={({ field }) => (
              <NumberInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                step={1}
                min={1}
              />
            )}
          />
        </Field>
        <Field label="«متأخر» بعد (دقيقة)" error={errors.late_alert_minutes?.message}>
<Controller
            control={form.control}
            name="late_alert_minutes"
            render={({ field }) => (
              <NumberInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                step={1}
                min={1}
              />
            )}
          />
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
