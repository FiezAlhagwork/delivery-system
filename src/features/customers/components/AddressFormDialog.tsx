'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { toast } from '@/components/ui/Toast';
import { handleFormError } from '@/lib/api/form-errors';
import type { Address } from '@/lib/api/types';
import { useAreas } from '@/features/settings/hooks';
import { Can } from '@/lib/auth/Can';
import { useSaveAddress } from '../hooks';
import { addressSchema, type AddressFormInput, type AddressFormOutput } from '../schemas';

type Props = {
  customerId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Absent: add a new address. */
  address?: Address;
};

export function AddressFormDialog({ customerId, open, onOpenChange, address }: Props) {
  const formId = useId();
  const save = useSaveAddress(customerId);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={address ? 'تعديل العنوان' : 'إضافة عنوان'}
      description={address ? 'لا يغيّر الطلبات القديمة.' : undefined}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={save.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={save.isPending}>
            {address ? 'حفظ' : 'إضافة'}
          </Button>
        </>
      }
    >
      <AddressForm
        formId={formId}
        address={address}
        onSubmit={(input, setError) =>
          save.mutate(
            { id: address?.id, input },
            {
              onSuccess: () => {
                toast(address ? 'حُفظ العنوان' : 'أُضيف العنوان', { type: 'success' });
                onOpenChange(false);
              },
              onError: (error) => handleFormError(error, setError),
            },
          )
        }
      />
    </Dialog>
  );
}

type FormApi = ReturnType<typeof useForm<AddressFormInput, unknown, AddressFormOutput>>;

function AddressForm({
  formId,
  address,
  onSubmit,
}: {
  formId: string;
  address?: Address;
  onSubmit: (input: AddressFormOutput, setError: FormApi['setError']) => void;
}) {
  const areas = useAreas(true);
  const form = useForm<AddressFormInput, unknown, AddressFormOutput>({
    resolver: zodResolver(addressSchema),
    defaultValues: { label: address?.label ?? '', text: address?.text ?? '', area_id: address?.area?.id ?? null },
  });
  const { errors } = form.formState;

  const areaOptions = (areas.data ?? []).map((area) => ({ value: String(area.id), label: area.name }));
  // An address may keep an area that was disabled later: keep it selectable so editing does not drop it.
  if (address?.area && !areaOptions.some((o) => o.value === String(address.area?.id))) {
    areaOptions.unshift({ value: String(address.area.id), label: `${address.area.name} (موقوفة)` });
  }
  // Required while there are areas to pick from; with none yet, staff can still save addresses.
  const areaRequired = areaOptions.length > 0;

  const submit = (values: AddressFormOutput) => {
    if (areaRequired && values.area_id === null) {
      form.setError('area_id', { type: 'required', message: 'اختر المنطقة' }, { shouldFocus: true });
      return;
    }
    onSubmit(values, form.setError);
  };

  return (
    <form
      id={formId}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit(submit)}
    >
      <Field label="التسمية" error={errors.label?.message} description="اختياري: بيت، عمل…">
        <Input {...form.register('label')} autoComplete="off" />
      </Field>
      <Field
        label="المنطقة"
        required={areaRequired}
        error={errors.area_id?.message}
        description={areas.isSuccess && !areaRequired ? 'لا يوجد مناطق بعد' : undefined}
        labelAction={
          areas.isSuccess && !areaRequired ? (
            <Can permission="settings.manage">
              <Link href="/settings" className="text-xs font-semibold underline-offset-4 hover:underline">
                إضافة مناطق
              </Link>
            </Can>
          ) : undefined
        }
      >
        <Controller
          control={form.control}
          name="area_id"
          render={({ field }) => (
            <Select
              options={areaOptions}
              value={field.value === null || field.value === undefined ? null : String(field.value)}
              onChange={(value) => field.onChange(value ? Number(value) : null)}
              disabled={areas.isPending || !areaRequired}
              placeholder={areas.isPending ? 'جارٍ التحميل…' : 'اختر المنطقة'}
            />
          )}
        />
      </Field>
      <Field label="العنوان" required error={errors.text?.message}>
        <Textarea {...form.register('text')} rows={3} autoFocus placeholder="الحي، الشارع، البناء، الطابق" />
      </Field>
    </form>
  );
}
