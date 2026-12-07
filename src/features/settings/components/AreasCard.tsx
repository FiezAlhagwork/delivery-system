'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { MapPinned, Pencil, Plus } from 'lucide-react';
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
import type { Area } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { useAreas, useSaveArea } from '../hooks';
import { areaSchema, type AreaFormValues } from '../schemas';

/** All areas, disabled included. No delete: disabling hides an area from the address form only. */
export function AreasCard() {
  const areas = useAreas(false);
  const save = useSaveArea();
  const [editing, setEditing] = useState<Area | 'new' | null>(null);

  const toggle = (area: Area, active: boolean) =>
    save.mutate(
      { id: area.id, input: { name: area.name, is_active: active } },
      {
        onSuccess: () => toast(active ? 'فُعّلت المنطقة' : 'أُوقفت المنطقة', { type: 'success' }),
        onError: toastActionError,
      },
    );

  return (
    <Card>
      <CardHeader
        title="المناطق"
        actions={
          <Button size="sm" onClick={() => setEditing('new')}>
            <Plus className="size-4" aria-hidden />
            إضافة منطقة
          </Button>
        }
      />
      {areas.isPending ? (
        <div className="flex flex-col gap-3 p-4">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      ) : areas.isError ? (
        <EmptyState
          icon={<MapPinned />}
          title="تعذّر تحميل المناطق"
          action={
            <Button variant="outline" onClick={() => void areas.refetch()}>
              إعادة المحاولة
            </Button>
          }
        />
      ) : areas.data.length === 0 ? (
        <EmptyState icon={<MapPinned />} title="لا يوجد مناطق بعد" />
      ) : (
        <ul className="divide-y divide-border">
          {areas.data.map((area) => (
            <li key={area.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className={cn('flex-1 text-sm', !area.is_active && 'text-muted line-through')}>
                {area.name}
              </span>
              <Switch
                checked={area.is_active}
                onCheckedChange={(active) => toggle(area, active)}
                disabled={save.isPending}
                label={area.is_active ? 'فعّالة' : 'موقوفة'}
              />
              <IconButton label={`تعديل ${area.name}`} size="sm" onClick={() => setEditing(area)}>
                <Pencil className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
      <AreaDialog area={editing} onClose={() => setEditing(null)} />
    </Card>
  );
}

function AreaDialog({ area, onClose }: { area: Area | 'new' | null; onClose: () => void }) {
  const formId = useId();
  const save = useSaveArea();
  const existing = area !== 'new' && area !== null ? area : undefined;

  return (
    <Dialog
      open={area !== null}
      onOpenChange={(open) => !open && onClose()}
      size="sm"
      title={existing ? 'تعديل المنطقة' : 'إضافة منطقة'}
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
      {area !== null ? (
        <AreaForm
          formId={formId}
          defaultName={existing?.name ?? ''}
          onSubmit={(values, setError) =>
            save.mutate(
              { id: existing?.id, input: { name: values.name, is_active: existing?.is_active ?? true } },
              {
                onSuccess: () => {
                  toast('حُفظت المنطقة', { type: 'success' });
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

type FormApi = ReturnType<typeof useForm<AreaFormValues>>;

function AreaForm({
  formId,
  defaultName,
  onSubmit,
}: {
  formId: string;
  defaultName: string;
  onSubmit: (values: AreaFormValues, setError: FormApi['setError']) => void;
}) {
  const form = useForm<AreaFormValues>({
    resolver: zodResolver(areaSchema),
    defaultValues: { name: defaultName },
  });

  return (
    <form id={formId} noValidate onSubmit={form.handleSubmit((values) => onSubmit(values, form.setError))}>
      <Field label="اسم المنطقة" required error={form.formState.errors.name?.message}>
        <Input {...form.register('name')} autoFocus autoComplete="off" />
      </Field>
    </form>
  );
}
