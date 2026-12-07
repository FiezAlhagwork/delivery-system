'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { OtpInput } from '@/components/ui/OtpInput';
import { clerkErrorField, clerkErrorMessage } from '../clerk-errors';
import { codeSchema, type CodeValues } from '../schemas';
import { FormError } from './FormError';

type CodeFormProps = {
  submitLabel: string;
  /** Returns Clerk's error, or null on success. */
  onSubmit: (code: string) => Promise<unknown>;
  onResend: () => Promise<unknown>;
  onBack?: () => void;
};

/** 6-digit email code step (sign-up OTP, new-device check, password reset). */
export function CodeForm({ submitLabel, onSubmit, onResend, onBack }: CodeFormProps) {
  const form = useForm<CodeValues>({ resolver: zodResolver(codeSchema), defaultValues: { code: '' } });
  const [formError, setFormError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [resending, setResending] = useState(false);

  const submit = form.handleSubmit(async ({ code }) => {
    setFormError(null);
    const error = await onSubmit(code);
    if (!error) return;
    if (clerkErrorField(error) === 'code') form.setError('code', { message: clerkErrorMessage(error) });
    else setFormError(clerkErrorMessage(error));
  });

  const resend = async () => {
    setFormError(null);
    setResending(true);
    const error = await onResend();
    setResending(false);
    if (error) setFormError(clerkErrorMessage(error));
    else setResent(true);
  };

  const { errors, isSubmitting } = form.formState;

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <Field label="رمز التحقق" error={errors.code?.message}>
        <Controller
          control={form.control}
          name="code"
          render={({ field }) => (
            <OtpInput
              {...field}
              invalid={Boolean(errors.code)}
              disabled={isSubmitting}
              autoFocus
              onComplete={() => void submit()}
            />
          )}
        />
      </Field>
      <FormError message={formError} />
      <Button type="submit" size="lg" loading={isSubmitting}>
        {submitLabel}
      </Button>
      <div className="flex items-center justify-between text-sm">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-foreground"
          >
            <ArrowRight className="size-4" aria-hidden />
            رجوع
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={resend}
          disabled={resending}
          className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline disabled:opacity-50"
        >
          <RotateCw className={resending ? 'size-3.5 animate-spin' : 'size-3.5'} aria-hidden />
          {resent ? 'تم الإرسال، أرسل مجدداً' : 'إرسال الرمز مجدداً'}
        </button>
      </div>
    </form>
  );
}
