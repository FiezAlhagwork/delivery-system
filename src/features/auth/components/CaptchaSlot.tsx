import { ShieldCheck } from 'lucide-react';

/**
 * Where Clerk mounts its bot-protection widget (Cloudflare Turnstile) in our own forms.
 * Without #clerk-captcha Clerk falls back to its own "Verifying your request" modal.
 * The widget itself is a Cloudflare iframe and cannot be styled, so we frame it in our
 * own box. The box stays hidden until Clerk actually mounts the widget.
 * Render one per screen, inside the form, above the submit button.
 */
export function CaptchaSlot() {
  return (
    <div className="hidden flex-col gap-3 rounded-lg border border-border bg-surface-muted p-4 has-[iframe]:flex">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <ShieldCheck className="size-4" aria-hidden />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-foreground">تحقق أمني سريع</span>
          <span className="text-xs text-muted">نتأكد أن الطلب من شخص حقيقي، لن يستغرق إلا ثوانٍ</span>
        </div>
      </div>
      <div
        id="clerk-captcha"
        data-cl-theme="light"
        data-cl-size="flexible"
        data-cl-language="ar"
        className="overflow-hidden rounded-md"
      />
    </div>
  );
}
