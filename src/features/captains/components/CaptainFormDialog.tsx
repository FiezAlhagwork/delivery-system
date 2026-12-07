'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Phone } from 'lucide-react';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input, Textarea } from '@/components/ui/Input';
import { toast } from '@/components/ui/Toast';
import { handleFormError } from '@/lib/api/form-errors';
import type { CaptainWithStatus } from '@/lib/api/types';
import { useSaveCaptain } from '../hooks';
import { captainSchema, type CaptainFormInput, type CaptainFormOutput } from '../schemas';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Absent: add a new captain. */
  captain?: CaptainWithStatus;
};

export function CaptainFormDialog({ open, onOpenChange, captain }: Props) {
  const formId = useId();
  const save = useSaveCaptain();

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={captain ? 'تعديل الكابتن' : 'إضافة كابتن'}
      description={captain ? undefined : 'يُضاف حاضراً ومتاحاً مباشرة.'}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={save.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={save.isPending}>
            {captain ? 'حفظ' : 'إضافة'}
          </Button>
        </>
      }
    >
      <CaptainForm
        formId={formId}
        captain={captain}
        onSubmit={(input, setError) =>
          save.mutate(
            { id: captain?.id, input },
            {
              onSuccess: () => {
                toast(captain ? 'حُفظ الكابتن' : 'أُضيف الكابتن', { type: 'success' });
                onOpenChange(false);
              },
              onError: (error) => handleFormError(error, setError, { CAPTAIN_MOBILE_TAKEN: 'mobile' }),
            },
          )
        }
      />
    </Dialog>
  );
}

type FormApi = ReturnType<typeof useForm<CaptainFormInput, unknown, CaptainFormOutput>>;

/** Mounted only while the dialog is open, so it starts fresh each time. */
function CaptainForm({
  formId,
  captain,
  onSubmit,
}: {
  formId: string;
  captain?: CaptainWithStatus;
  onSubmit: (input: CaptainFormOutput, setError: FormApi['setError']) => void;
}) {
  const form = useForm<CaptainFormInput, unknown, CaptainFormOutput>({
    resolver: zodResolver(captainSchema),
    defaultValues: { name: captain?.name ?? '', mobile: captain?.mobile ?? '', notes: captain?.notes ?? '' },
  });
  const { errors } = form.formState;

  return (
    <form
      id={formId}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit((values) => onSubmit(values, form.setError))}
    >
      <Field label="الاسم" required error={errors.name?.message}>
        <Input {...form.register('name')} autoFocus autoComplete="off" />
      </Field>
      <Field label="رقم الموبايل" required error={errors.mobile?.message} description="مثال: 0944123456">
        <Input {...form.register('mobile')} type="tel" dir="ltr" startIcon={<Phone />} autoComplete="off" />
      </Field>
      <Field label="ملاحظات" error={errors.notes?.message}>
        <Textarea {...form.register('notes')} rows={3} />
      </Field>
    </form>
  );
}
