'use client';

import { ImageUp } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Logo } from '@/components/ui/Logo';
import { toast } from '@/components/ui/Toast';
import { toastActionError } from '@/lib/api/form-errors';
import { toApiError } from '@/lib/api/errors';
import { useUploadLogo } from '../hooks';
import { LOGO_MAX_BYTES, LOGO_TYPES } from '../schemas';

/** Office logo. Without one, the default brand logo is shown. */
export function LogoCard({ logoUrl }: { logoUrl: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useUploadLogo();

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return toast('الشعار صورة PNG أو JPG فقط');
    if (file.size > LOGO_MAX_BYTES) return toast('حجم الشعار 2MB كحد أقصى');
    upload.mutate(file, {
      onSuccess: () => toast('رُفع الشعار', { type: 'success' }),
      onError: (error) => {
        const apiError = toApiError(error);
        // 422 here is about the file itself: show its message.
        if (apiError.status === 422) toast(apiError.fields.logo?.[0] ?? apiError.message);
        else toastActionError(error);
      },
    });
  };

  return (
    <Card>
      <CardHeader title="الشعار" />
      <CardBody className="flex flex-wrap items-center gap-5">
        <div className="flex h-20 w-44 items-center justify-center rounded-lg bg-secondary p-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- server URL, not a static asset
            <img src={logoUrl} alt="شعار المكتب" className="max-h-full max-w-full object-contain" />
          ) : (
            <Logo className="h-9" />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">PNG أو JPG، حتى 2MB.</p>
          <Button variant="outline" className="self-start" loading={upload.isPending} onClick={() => input.current?.click()}>
            <ImageUp className="size-4" aria-hidden />
            {logoUrl ? 'تغيير الشعار' : 'رفع شعار'}
          </Button>
          <input
            ref={input}
            type="file"
            accept={LOGO_TYPES.join(',')}
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      </CardBody>
    </Card>
  );
}
