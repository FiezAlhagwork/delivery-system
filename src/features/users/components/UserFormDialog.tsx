'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useId } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { toast } from '@/components/ui/Toast';
import { ROLE_LABELS } from '@/config/navigation';
import { handleFormError } from '@/lib/api/form-errors';
import type { Role, User } from '@/lib/api/types';
import { useCreateUser, useUpdateUser } from '../hooks';
import {
  createUserSchema,
  updateUserSchema,
  type CreateUserFormInput,
  type CreateUserFormOutput,
  type UpdateUserFormInput,
  type UpdateUserFormOutput,
} from '../schemas';

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Role[]).map((value) => ({ value, label: ROLE_LABELS[value] }));

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Absent: add a new user. */
  user?: User;
};

export function UserFormDialog({ open, onOpenChange, user }: Props) {
  const formId = useId();
  const create = useCreateUser();
  const update = useUpdateUser();
  const pending = create.isPending || update.isPending;

  const done = (message: string) => {
    toast(message, { type: 'success' });
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={user ? 'تعديل المستخدم' : 'إضافة مستخدم'}
      description={
        user
          ? undefined
          : 'يُضاف كصلاحية فقط. بعدها ينشئ الموظف حسابه بنفسه بهذا الإيميل من صفحة إنشاء الحساب.'
      }
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            {user ? 'حفظ' : 'إضافة'}
          </Button>
        </>
      }
    >
      {user ? (
        <EditUserForm
          formId={formId}
          user={user}
          onSubmit={(input, setError) =>
            update.mutate(
              { id: user.id, input },
              { onSuccess: () => done('حُفظ المستخدم'), onError: (error) => handleFormError(error, setError) },
            )
          }
        />
      ) : (
        <CreateUserForm
          formId={formId}
          onSubmit={(input, setError) =>
            create.mutate(input, {
              onSuccess: () => done('أُضيف المستخدم'),
              onError: (error) => handleFormError(error, setError),
            })
          }
        />
      )}
    </Dialog>
  );
}

type CreateForm = ReturnType<typeof useForm<CreateUserFormInput, unknown, CreateUserFormOutput>>;
type EditForm = ReturnType<typeof useForm<UpdateUserFormInput, unknown, UpdateUserFormOutput>>;

function CreateUserForm({
  formId,
  onSubmit,
}: {
  formId: string;
  onSubmit: (input: CreateUserFormOutput, setError: CreateForm['setError']) => void;
}) {
  const form = useForm<CreateUserFormInput, unknown, CreateUserFormOutput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { email: '', role: 'staff', name: '' },
  });
  const { errors } = form.formState;

  return (
    <form
      id={formId}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit((values) => onSubmit(values, form.setError))}
    >
      <Field label="الإيميل" required error={errors.email?.message}>
        <Input {...form.register('email')} type="email" dir="ltr" startIcon={<Mail />} autoFocus />
      </Field>
      <Field label="الدور" required error={errors.role?.message}>
        <Controller
          control={form.control}
          name="role"
          render={({ field }) => (
            <Select options={ROLE_OPTIONS} value={field.value} onChange={field.onChange} name={field.name} />
          )}
        />
      </Field>
      <Field label="الاسم" error={errors.name?.message} description="اختياري: يُؤخذ من حسابه عند أول دخول">
        <Input {...form.register('name')} autoComplete="off" />
      </Field>
    </form>
  );
}

function EditUserForm({
  formId,
  user,
  onSubmit,
}: {
  formId: string;
  user: User;
  onSubmit: (input: UpdateUserFormOutput, setError: EditForm['setError']) => void;
}) {
  const form = useForm<UpdateUserFormInput, unknown, UpdateUserFormOutput>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: { role: user.role, name: user.name ?? '' },
  });
  const { errors } = form.formState;

  return (
    <form
      id={formId}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit((values) => onSubmit(values, form.setError))}
    >
      <Field label="الإيميل" description="لا يُعدَّل: لتغييره أوقف هذا المستخدم وأضف الإيميل الجديد.">
        <Input value={user.email} type="email" dir="ltr" startIcon={<Mail />} disabled readOnly />
      </Field>
      <Field label="الدور" required error={errors.role?.message}>
        <Controller
          control={form.control}
          name="role"
          render={({ field }) => (
            <Select options={ROLE_OPTIONS} value={field.value} onChange={field.onChange} name={field.name} />
          )}
        />
      </Field>
      <Field label="الاسم" error={errors.name?.message}>
        <Input {...form.register('name')} autoComplete="off" autoFocus />
      </Field>
    </form>
  );
}
