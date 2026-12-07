'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Ban, Pencil, Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, CardHeader, EmptyState, Skeleton } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { toast } from '@/components/ui/Toast';
import { handleFormError, toastActionError } from '@/lib/api/form-errors';
import type { CancelReason } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { useCancelReasons, useSaveCancelReason } from '../hooks';
import { cancelReasonSchema, type CancelReasonFormValues } from '../schemas';

/** All reasons, disabled included. No delete: disabling hides a reason from the cancel dialog only. */
export function CancelReasonsCard() {
  const reasons = useCancelReasons(false);
  const save = useSaveCancelReason();
  const [editing, setEditing] = useState<CancelReason | 'new' | null>(null);

  const toggle = (reason: CancelReason, active: boolean) =>
    save.mutate(
      { id: reason.id, input: { text: reason.text, is_active: active } },
      {
        onSuccess: () => toast(active ? 'فُعّل السبب' : 'عُطّل السبب', { type: 'success' }),
        onError: toastActionError,
      },
    );

  return (
    <Card>
      <CardHeader
        title="أسباب الإلغاء"
        actions={
          <Button size="sm" onClick={() => setEditing('new')}>
            <Plus className="size-4" aria-hidden />
            إضافة سبب
          </Button>
        }
      />
      {reasons.isPending ? (
        <div className="flex flex-col gap-3 p-4">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      ) : reasons.isError ? (
        <EmptyState
          icon={<Ban />}
          title="تعذّر تحميل الأسباب"
          action={
            <Button variant="outline" onClick={() => void reasons.refetch()}>
              إعادة المحاولة
            </Button>
          }
        />
      ) : reasons.data.length === 0 ? (
        <EmptyState icon={<Ban />} title="لا يوجد أسباب بعد" />
      ) : (
        <ul className="divide-y divide-border">
          {reasons.data.map((reason) => (
            <li key={reason.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className={cn('flex-1 text-sm', !reason.is_active && 'text-muted line-through')}>
                {reason.text}
              </span>
              <Switch
                checked={reason.is_active}
                onCheckedChange={(active) => toggle(reason, active)}
                disabled={save.isPending}
                label={reason.is_active ? 'فعّال' : 'معطّل'}
              />
              <IconButton label={`تعديل ${reason.text}`} size="sm" onClick={() => setEditing(reason)}>
                <Pencil className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
      <ReasonDialog reason={editing} onClose={() => setEditing(null)} />
    </Card>
  );
}

function ReasonDialog({ reason, onClose }: { reason: CancelReason | 'new' | null; onClose: () => void }) {
  const formId = useId();
  const save = useSaveCancelReason();
  const existing = reason !== 'new' && reason !== null ? reason : undefined;

  return (
    <Dialog
      open={reason !== null}
      onOpenChange={(open) => !open && onClose()}
      size="sm"
      title={existing ? 'تعديل سبب الإلغاء' : 'إضافة سبب إلغاء'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={save.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={save.isPending}>
            حفظ
          </Button>
        </>
      }
    >
      {reason !== null ? (
        <ReasonForm
          formId={formId}
          defaultText={existing?.text ?? ''}
          onSubmit={(values, setError) =>
            save.mutate(
              { id: existing?.id, input: { text: values.text, is_active: existing?.is_active ?? true } },
              {
                onSuccess: () => {
                  toast('حُفظ السبب', { type: 'success' });
                  onClose();
                },
                onError: (error) => handleFormError(error, setError),
              },
            )
          }
        />
      ) : null}
    </Dialog>
  );
}

type FormApi = ReturnType<typeof useForm<CancelReasonFormValues>>;

function ReasonForm({
  formId,
  defaultText,
  onSubmit,
}: {
  formId: string;
  defaultText: string;
  onSubmit: (values: CancelReasonFormValues, setError: FormApi['setError']) => void;
}) {
  const form = useForm<CancelReasonFormValues>({
    resolver: zodResolver(cancelReasonSchema),
    defaultValues: { text: defaultText },
  });

  return (
    <form id={formId} noValidate onSubmit={form.handleSubmit((values) => onSubmit(values, form.setError))}>
      <Field label="السبب" required error={form.formState.errors.text?.message}>
        <Input {...form.register('text')} autoFocus autoComplete="off" />
      </Field>
    </form>
  );
}
