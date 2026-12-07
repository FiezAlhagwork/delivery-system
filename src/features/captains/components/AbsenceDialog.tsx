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
import { useMarkAbsent } from '../hooks';
import { absenceSchema, type AbsenceFormInput, type AbsenceFormOutput } from '../schemas';

/** "Absent today": recorded for the server's current work day, back automatically at the next one. */
export function AbsenceDialog({
  captain,
  onOpenChange,
}: {
  captain: { id: number; name: string } | null;
  onOpenChange: (open: boolean) => void;
}) {
  const formId = useId();
  const absent = useMarkAbsent();

  return (
    <Dialog
      open={captain !== null}
      onOpenChange={onOpenChange}
      size="sm"
      title={`تسجيل ${captain?.name ?? ''} غائباً اليوم`}
      description="يعود حاضراً تلقائياً مع بداية يوم العمل التالي."
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={absent.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={absent.isPending}>
            تسجيل الغياب
          </Button>
        </>
      }
    >
      {captain ? (
        <AbsenceForm
          formId={formId}
          onSubmit={({ note }, setError) =>
            absent.mutate(
              { id: captain.id, note },
              {
                onSuccess: () => {
                  toast('سُجّل الغياب', { type: 'success' });
                  onOpenChange(false);
                },
                onError: (error) => {
                  // A 409 (open order, already absent) closes the dialog: the list is refetched.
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

type FormApi = ReturnType<typeof useForm<AbsenceFormInput, unknown, AbsenceFormOutput>>;

function AbsenceForm({
  formId,
  onSubmit,
}: {
  formId: string;
  onSubmit: (values: AbsenceFormOutput, setError: FormApi['setError']) => void;
}) {
  const form = useForm<AbsenceFormInput, unknown, AbsenceFormOutput>({
    resolver: zodResolver(absenceSchema),
    defaultValues: { note: '' },
  });

  return (
    <form id={formId} noValidate onSubmit={form.handleSubmit((values) => onSubmit(values, form.setError))}>
      <Field label="ملاحظة" error={form.formState.errors.note?.message}>
        <Textarea {...form.register('note')} rows={3} autoFocus placeholder="اختياري" />
      </Field>
    </form>
  );
}
