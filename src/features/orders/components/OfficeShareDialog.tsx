'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { NumberInput } from '@/components/ui/NumberInput';
import { toast } from '@/components/ui/Toast';
import { handleFormError } from '@/lib/api/form-errors';
import type { OrderDetail } from '@/lib/api/types';
import { formatMoney } from '@/lib/format';
import { useUpdateOfficeShare } from '../hooks';
import { shareSchema, type ShareValues } from '../schemas';
import { StaleBanner, staleBy } from './StaleBanner';

type Props = { order: OrderDetail; open: boolean; onOpenChange: (open: boolean) => void };

/** Admin only (`actions.edit_share`): the office share on this one order. */
export function OfficeShareDialog({ order, open, onOpenChange }: Props) {
  const formId = useId();
  const update = useUpdateOfficeShare(order.id);
  const [stale, setStale] = useState<{ by: string | null } | null>(null);
  const form = useForm<ShareValues>({
    resolver: zodResolver(shareSchema),
    values: { office_share: order.office_share ?? 0 },
    resetOptions: { keepDirtyValues: true },
  });
  const share = useWatch({ control: form.control, name: 'office_share' });

  const close = (next: boolean) => {
    if (!next) setStale(null);
    onOpenChange(next);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      title={`حصة المكتب، الطلب #${order.number}`}
      description={`الأجرة ${formatMoney(order.fee)}. الحصة من صفر حتى الأجرة.`}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={() => close(false)} disabled={update.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={update.isPending}>
            حفظ
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        className="flex flex-col gap-4"
        onSubmit={form.handleSubmit((values) =>
          update.mutate(
            { office_share: values.office_share, updated_at: order.updated_at },
            {
              onSuccess: () => {
                toast('حُفظت الحصة', { type: 'success' });
                close(false);
              },
              onError: (error) => {
                const apiError = handleFormError(error, form.setError, { SHARE_GREATER_THAN_FEE: 'office_share' });
                if (apiError.code === 'STALE_ORDER') setStale({ by: staleBy(apiError.context) });
              },
            },
          ),
        )}
      >
        {stale ? <StaleBanner by={stale.by} onReload={() => setStale(null)} /> : null}
        <Field
          label="حصة المكتب (ل.س جديدة)"
          required
          error={form.formState.errors.office_share?.message}
          description={Number.isFinite(share) ? formatMoney(share) : undefined}
        >
<Controller
            control={form.control}
            name="office_share"
            render={({ field }) => (
              <NumberInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                step={10}
                min={0}
                autoFocus
              />
            )}
          />
        </Field>
      </form>
    </Dialog>
  );
}
