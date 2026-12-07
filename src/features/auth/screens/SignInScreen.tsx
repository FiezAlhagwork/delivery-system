'use client';

import { useSignIn } from '@clerk/nextjs';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { clerkErrorField, clerkErrorMessage, CLERK_FALLBACK_MESSAGE } from '../clerk-errors';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { FormError } from '../components/FormError';
import { CaptchaSlot } from '../components/CaptchaSlot';
import { CodeForm } from '../components/CodeForm';
import {
  emailSchema,
  newPasswordSchema,
  signInSchema,
  type EmailValues,
  type NewPasswordValues,
  type SignInValues,
} from '../schemas';
import { useFinalizeNavigate } from '../use-finalize';

type Step = 'credentials' | 'device-code' | 'reset-email' | 'reset-code' | 'reset-password';

export function SignInScreen() {
  const { signIn } = useSignIn();
  const navigate = useFinalizeNavigate();
  const [step, setStep] = useState<Step>('credentials');
  const [email, setEmail] = useState('');

  const finalize = async () => {
    const { error } = await signIn.finalize({ navigate });
    return error;
  };

  /** Moves the flow forward based on Clerk's status. Returns an error to show, if any. */
  const advance = async (): Promise<unknown> => {
    switch (signIn.status) {
      case 'complete':
        return finalize();
      case 'needs_second_factor':
      case 'needs_client_trust': {
        const { error } = await signIn.mfa.sendEmailCode();
        if (!error) setStep('device-code');
        return error;
      }
      case 'needs_new_password':
        setStep('reset-password');
        return null;
      default:
        return { code: 'unsupported_status' };
    }
  };

  const restart = () => {
    void signIn.reset();
    setStep('credentials');
  };

  if (step === 'device-code') {
    return (
      <AuthLayout title="تأكيد الجهاز" description={<>أرسلنا رمزاً إلى <b dir="ltr">{email}</b></>}>
        <CodeForm
          submitLabel="تأكيد"
          onSubmit={async (code) => (await signIn.mfa.verifyEmailCode({ code })).error ?? advance()}
          onResend={async () => (await signIn.mfa.sendEmailCode()).error}
          onBack={restart}
        />
      </AuthLayout>
    );
  }

  if (step === 'reset-email') {
    return (
      <AuthLayout title="نسيت كلمة السر" description="أدخل إيميلك لنرسل لك رمز إعادة التعيين">
        <ResetEmailForm
          defaultEmail={email}
          onBack={restart}
          onSubmit={async (value) => {
            setEmail(value);
            const created = await signIn.create({ identifier: value });
            if (created.error) return created.error;
            const sent = await signIn.resetPasswordEmailCode.sendCode();
            if (!sent.error) setStep('reset-code');
            return sent.error;
          }}
        />
      </AuthLayout>
    );
  }

  if (step === 'reset-code') {
    return (
      <AuthLayout title="رمز إعادة التعيين" description={<>أرسلنا رمزاً إلى <b dir="ltr">{email}</b></>}>
        <CodeForm
          submitLabel="متابعة"
          onSubmit={async (code) =>
            (await signIn.resetPasswordEmailCode.verifyCode({ code })).error ?? advance()
          }
          onResend={async () => (await signIn.resetPasswordEmailCode.sendCode()).error}
          onBack={restart}
        />
      </AuthLayout>
    );
  }

  if (step === 'reset-password') {
    return (
      <AuthLayout title="كلمة سر جديدة">
        <NewPasswordForm
          onSubmit={async (password) =>
            (await signIn.resetPasswordEmailCode.submitPassword({ password })).error ?? advance()
          }
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="تسجيل الدخول"
      description="أهلاً بعودتك، أدخل بياناتك للمتابعة إلى لوحة التحكم"
      footer={
        <>
          ما عندك حساب؟{' '}
          <Link href="/sign-up" className="font-semibold text-foreground underline-offset-4 hover:underline">
            إنشاء حساب
          </Link>
        </>
      }
    >
      <CredentialsForm
        onForgot={(value) => {
          setEmail(value);
          setStep('reset-email');
        }}
        onSubmit={async (values) => {
          setEmail(values.email);
          const { error } = await signIn.password({ identifier: values.email, password: values.password });
          return error ?? advance();
        }}
      />
    </AuthLayout>
  );
}

function CredentialsForm({
  onSubmit,
  onForgot,
}: {
  onSubmit: (values: SignInValues) => Promise<unknown>;
  onForgot: (email: string) => void;
}) {
  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const [formError, setFormError] = useState<string | null>(null);
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setFormError(null);
    const error = await onSubmit(values);
    if (!error) return;
    const field = clerkErrorField(error);
    const message = clerkErrorMessage(error);
    if (field === 'email' || field === 'password') form.setError(field, { message });
    else setFormError(message);
  });

  return (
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
      <Field
        label="كلمة السر"
        error={errors.password?.message}
        labelAction={
          <button
            type="button"
            onClick={() => onForgot(form.getValues('email'))}
            className="text-sm font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            نسيت كلمة السر؟
          </button>
        }
      >
        <PasswordInput {...form.register('password')} autoComplete="current-password" placeholder="••••••••" />
      </Field>
      <FormError message={formError} />
      <CaptchaSlot />
      <Button type="submit" size="lg" loading={isSubmitting} className="mt-2">
        تسجيل الدخول
        <ArrowLeft className="size-4" aria-hidden />
      </Button>
    </form>
  );
}

function ResetEmailForm({
  defaultEmail,
  onSubmit,
  onBack,
}: {
  defaultEmail: string;
  onSubmit: (email: string) => Promise<unknown>;
  onBack: () => void;
}) {
  const form = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: defaultEmail },
  });
  const [formError, setFormError] = useState<string | null>(null);

  const submit = form.handleSubmit(async ({ email }) => {
    setFormError(null);
    const error = await onSubmit(email);
    if (!error) return;
    if (clerkErrorField(error) === 'email') form.setError('email', { message: clerkErrorMessage(error) });
    else setFormError(clerkErrorMessage(error));
  });

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <Field label="الإيميل" error={form.formState.errors.email?.message}>
        <Input
          {...form.register('email')}
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          startIcon={<Mail />}
          autoFocus
        />
      </Field>
      <FormError message={formError} />
      <CaptchaSlot />
      <Button type="submit" size="lg" loading={form.formState.isSubmitting}>
        إرسال الرمز
      </Button>
      <Button type="button" variant="ghost" onClick={onBack}>
        <ArrowRight className="size-4" aria-hidden />
        رجوع لتسجيل الدخول
      </Button>
    </form>
  );
}

function NewPasswordForm({ onSubmit }: { onSubmit: (password: string) => Promise<unknown> }) {
  const form = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '' },
  });
  const [formError, setFormError] = useState<string | null>(null);

  const submit = form.handleSubmit(async ({ password }) => {
    setFormError(null);
    const error = await onSubmit(password);
    if (!error) return;
    if (clerkErrorField(error) === 'password') {
      form.setError('password', { message: clerkErrorMessage(error) });
    } else {
      setFormError(clerkErrorMessage(error) || CLERK_FALLBACK_MESSAGE);
    }
  });

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <Field label="كلمة السر الجديدة" error={form.formState.errors.password?.message}>
        <PasswordInput
          {...form.register('password')}
          autoComplete="new-password"
          placeholder="8 أحرف على الأقل"
          autoFocus
        />
      </Field>
      <FormError message={formError} />
      <Button type="submit" size="lg" loading={form.formState.isSubmitting}>
        حفظ والدخول
      </Button>
    </form>
  );
}
