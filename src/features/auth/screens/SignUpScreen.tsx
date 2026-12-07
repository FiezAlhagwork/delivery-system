'use client';

import { useSignUp } from '@clerk/nextjs';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Mail } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { clerkErrorField, clerkErrorMessage } from '../clerk-errors';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { FormError } from '../components/FormError';
import { CaptchaSlot } from '../components/CaptchaSlot';
import { CodeForm } from '../components/CodeForm';
import { signUpSchema, type SignUpValues } from '../schemas';
import { useFinalizeNavigate } from '../use-finalize';

/**
 * Employee self sign-up: email + password, then the email OTP.
 * Access is still decided by GET /me: signing up alone grants nothing.
 */
export function SignUpScreen() {
  const { signUp } = useSignUp();
  const navigate = useFinalizeNavigate();
  const [email, setEmail] = useState<string | null>(null);

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', confirm: '' },
  });
  const [formError, setFormError] = useState<string | null>(null);
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setFormError(null);
    const created = await signUp.password({ emailAddress: values.email, password: values.password });
    const error = created.error ?? (await signUp.verifications.sendEmailCode()).error;
    if (!error) {
      setEmail(values.email);
      return;
    }
    const field = clerkErrorField(error);
    const message = clerkErrorMessage(error);
    if (field === 'email' || field === 'password') form.setError(field, { message });
    else setFormError(message);
  });

  if (email) {
    return (
      <AuthLayout title="تأكيد الإيميل" description={<>أرسلنا رمزاً إلى <b dir="ltr">{email}</b></>}>
        <CodeForm
          submitLabel="تأكيد وإنشاء الحساب"
          onSubmit={async (code) => {
            const { error } = await signUp.verifications.verifyEmailCode({ code });
            if (error) return error;
            if (signUp.status !== 'complete') return { code: 'unsupported_status' };
            return (await signUp.finalize({ navigate })).error;
          }}
          onResend={async () => (await signUp.verifications.sendEmailCode()).error}
          onBack={() => {
            void signUp.reset();
            setEmail(null);
          }}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="إنشاء حساب"
      description="استخدم الإيميل الذي أضافه المدير لحسابك"
      footer={
        <>
          عندك حساب؟{' '}
          <Link href="/sign-in" className="font-semibold text-foreground underline-offset-4 hover:underline">
            تسجيل الدخول
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="الإيميل" error={errors.email?.message}>
          <Input
            {...form.register('email')}
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            startIcon={<Mail />}
            autoFocus
          />
        </Field>
        <Field label="كلمة السر" error={errors.password?.message} description="8 أحرف على الأقل">
          <PasswordInput {...form.register('password')} autoComplete="new-password" placeholder="••••••••" />
        </Field>
        <Field label="تأكيد كلمة السر" error={errors.confirm?.message}>
          <PasswordInput {...form.register('confirm')} autoComplete="new-password" placeholder="••••••••" />
        </Field>
        <FormError message={formError} />
        <CaptchaSlot />
        <Button type="submit" size="lg" loading={isSubmitting} className="mt-2">
          إنشاء الحساب
          <ArrowLeft className="size-4" aria-hidden />
        </Button>
      </form>
    </AuthLayout>
  );
}
