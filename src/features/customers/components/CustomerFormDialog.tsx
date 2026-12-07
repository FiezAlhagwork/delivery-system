'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ExternalLink, Phone } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { toast } from '@/components/ui/Toast';
import { handleFormError } from '@/lib/api/form-errors';
import type { Customer } from '@/lib/api/types';
import { useSaveCustomer } from '../hooks';
import { customerSchema, type CustomerFormInput, type CustomerFormOutput } from '../schemas';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Absent: add a new customer, then open their profile. */
  customer?: Customer;
};

export function CustomerFormDialog({ open, onOpenChange, customer }: Props) {
  const formId = useId();
  const router = useRouter();
  const save = useSaveCustomer();

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={customer ? 'تعديل الزبون' : 'إضافة زبون'}
      description={customer ? 'لا يغيّر الطلبات والفواتير القديمة.' : undefined}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={save.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={save.isPending}>
            {customer ? 'حفظ' : 'إضافة'}
          </Button>
        </>
      }
    >
      <CustomerForm
        formId={formId}
        customer={customer}
        onSubmit={(input, setError, setTakenBy) =>
          save.mutate(
            { id: customer?.id, input },
            {
              onSuccess: (saved) => {
                toast(customer ? 'حُفظ الزبون' : 'أُضيف الزبون', { type: 'success' });
                onOpenChange(false);
                if (!customer) router.push(`/customers/${saved.id}`);
              },
              onError: (error) => {
                const apiError = handleFormError(error, setError, { MOBILE_TAKEN: 'mobile' });
                const takenBy = apiError.context.customer_id;
                setTakenBy(apiError.code === 'MOBILE_TAKEN' && typeof takenBy === 'number' ? takenBy : null);
              },
            },
          )
        }
      />
    </Dialog>
  );
}

type FormApi = ReturnType<typeof useForm<CustomerFormInput, unknown, CustomerFormOutput>>;

function CustomerForm({
  formId,
  customer,
  onSubmit,
}: {
  formId: string;
  customer?: Customer;
  onSubmit: (
    input: CustomerFormOutput,
    setError: FormApi['setError'],
    setTakenBy: (id: number | null) => void,
  ) => void;
}) {
  const form = useForm<CustomerFormInput, unknown, CustomerFormOutput>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: customer?.name ?? '', mobile: customer?.mobile ?? '' },
  });
  /** MOBILE_TAKEN: the customer who already has this number (context.customer_id). */
  const [takenBy, setTakenBy] = useState<number | null>(null);
  const { errors } = form.formState;

  return (
    <form
      id={formId}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit((values) => {
        setTakenBy(null);
        onSubmit(values, form.setError, setTakenBy);
      })}
    >
      <Field label="الاسم" required error={errors.name?.message}>
        <Input {...form.register('name')} autoFocus autoComplete="off" />
      </Field>
      <div className="flex flex-col gap-2">
        <Field label="رقم الموبايل" required error={errors.mobile?.message} description="مثال: 0944123456">
          <Input {...form.register('mobile')} type="tel" dir="ltr" startIcon={<Phone />} autoComplete="off" />
        </Field>
        {takenBy !== null && takenBy !== customer?.id ? (
          <Link
            href={`/customers/${takenBy}`}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-foreground underline underline-offset-4"
          >
            <ExternalLink className="size-3.5" aria-hidden />
            فتح ملف الزبون
          </Link>
        ) : null}
      </div>
    </form>
  );
}
