'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { UseQueryResult } from '@tanstack/react-query';
import { Pencil, Plus } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { useForm, type FieldValues, type UseFormSetError } from 'react-hook-form';
import { z } from 'zod';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { FormDialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { QueryState } from '@/components/ui/QueryState';
import { Switch } from '@/components/ui/Switch';
import { toast } from '@/components/ui/Toast';
import { handleFormError, toastActionError } from '@/lib/api/form-errors';
import { cn } from '@/lib/cn';

type LookupItem = { id: number; is_active: boolean };
type Values = { value: string };
type SaveCallbacks = { onSuccess: () => void; onError: (error: unknown) => void };

const toOneField =
  (setError: UseFormSetError<Values>): UseFormSetError<FieldValues> =>
  (_name, error, options) =>
    setError('value', error, options);

export type LookupTexts = {
  title: string;
  add: string;
  editTitle: string;
  addTitle: string;
  fieldLabel: string;
  loadError: string;
  empty: string;
  saved: string;
  activated: string;
  deactivated: string;
  /** Switch label for the active / disabled state. */
  active: string;
  inactive: string;
};

/**
 * A settings list of short named items (areas, cancel reasons): all items, disabled included, an
 * on/off switch per item and one text field to add or rename. No delete: disabling only hides the
 * item from the forms that offer it.
 */
export function LookupListCard<T extends LookupItem>({
  query,
  labelOf,
  field,
  saving,
  onSave,
  icon,
  texts,
}: {
  query: UseQueryResult<T[]>;
  labelOf: (item: T) => string;
  /** Validation of the one text field (its Arabic messages). */
  field: z.ZodType<string, string>;
  saving: boolean;
  /** Creates (no item) or updates an item. */
  onSave: (item: T | undefined, values: { text: string; active: boolean }, callbacks: SaveCallbacks) => void;
  icon: ReactNode;
  texts: LookupTexts;
}) {
  const [editing, setEditing] = useState<T | 'new' | null>(null);

  const toggle = (item: T, active: boolean) =>
    onSave(
      item,
      { text: labelOf(item), active },
      {
        onSuccess: () => toast(active ? texts.activated : texts.deactivated, { type: 'success' }),
        onError: toastActionError,
      },
    );

  return (
    <Card>
      <CardHeader
        title={texts.title}
        actions={
          <Button size="sm" onClick={() => setEditing('new')}>
            <Plus className="size-4" aria-hidden />
            {texts.add}
          </Button>
        }
      />
      <QueryState
        query={query}
        icon={icon}
        errorTitle={texts.loadError}
        isEmpty={(items) => items.length === 0}
        emptyTitle={texts.empty}
        rows={2}
      >
        {(items) => (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className={cn('flex-1 text-sm', !item.is_active && 'text-muted line-through')}>
                  {labelOf(item)}
                </span>
                <Switch
                  checked={item.is_active}
                  onCheckedChange={(active) => toggle(item, active)}
                  disabled={saving}
                  label={item.is_active ? texts.active : texts.inactive}
                />
                <IconButton label={`تعديل ${labelOf(item)}`} size="sm" onClick={() => setEditing(item)}>
                  <Pencil className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
      <EditDialog
        item={editing}
        onClose={() => setEditing(null)}
        labelOf={labelOf}
        field={field}
        saving={saving}
        onSave={onSave}
        texts={texts}
      />
    </Card>
  );
}

function EditDialog<T extends LookupItem>({
  item,
  onClose,
  labelOf,
  field,
  saving,
  onSave,
  texts,
}: {
  item: T | 'new' | null;
  onClose: () => void;
  labelOf: (item: T) => string;
  field: z.ZodType<string, string>;
  saving: boolean;
  onSave: (item: T | undefined, values: { text: string; active: boolean }, callbacks: SaveCallbacks) => void;
  texts: LookupTexts;
}) {
  const formId = useId();
  const existing = item !== 'new' && item !== null ? item : undefined;

  return (
    <FormDialog
      open={item !== null}
      onOpenChange={(open) => !open && onClose()}
      size="sm"
      title={existing ? texts.editTitle : texts.addTitle}
      formId={formId}
      pending={saving}
    >
      {item !== null ? (
        <EditForm
          formId={formId}
          label={texts.fieldLabel}
          field={field}
          defaultValue={existing ? labelOf(existing) : ''}
          onSubmit={(text, setError) =>
            onSave(
              existing,
              { text, active: existing?.is_active ?? true },
              {
                onSuccess: () => {
                  toast(texts.saved, { type: 'success' });
                  onClose();
                },
                // The server names the field `name` or `text`; this form has one field, so every message goes there.
                onError: (error) => handleFormError(error, toOneField(setError)),
              },
            )
          }
        />
      ) : null}
    </FormDialog>
  );
}

function EditForm({
  formId,
  label,
  field,
  defaultValue,
  onSubmit,
}: {
  formId: string;
  label: string;
  field: z.ZodType<string, string>;
  defaultValue: string;
  onSubmit: (text: string, setError: UseFormSetError<Values>) => void;
}) {
  const form = useForm<Values>({
    resolver: zodResolver(z.object({ value: field })),
    defaultValues: { value: defaultValue },
  });

  return (
    <form id={formId} noValidate onSubmit={form.handleSubmit((values) => onSubmit(values.value, form.setError))}>
      <Field label={label} required error={form.formState.errors.value?.message}>
        <Input {...form.register('value')} autoFocus autoComplete="off" />
      </Field>
    </form>
  );
}
