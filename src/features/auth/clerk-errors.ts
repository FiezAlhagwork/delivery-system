/**
 * Clerk returns English messages. We never show English, so known Clerk codes map to Arabic here.
 * This covers Clerk auth errors only; API errors keep their server Arabic message (CLAUDE.md › Errors).
 */
const MESSAGES: Record<string, string> = {
  form_identifier_not_found: 'لا يوجد حساب بهذا الإيميل',
  form_password_incorrect: 'كلمة السر غير صحيحة',
  form_password_pwned: 'كلمة السر هذه مكشوفة في تسريبات سابقة، اختر كلمة أخرى',
  form_password_length_too_short: 'كلمة السر قصيرة جداً',
  form_password_not_strong_enough: 'كلمة السر ضعيفة، اختر كلمة أقوى',
  form_password_validation_failed: 'كلمة السر غير صحيحة',
  form_identifier_exists: 'هذا الإيميل مسجّل مسبقاً، سجّل الدخول بدلاً من ذلك',
  form_param_format_invalid: 'صيغة الإيميل غير صحيحة',
  form_param_nil: 'هذا الحقل مطلوب',
  form_code_incorrect: 'الرمز غير صحيح',
  verification_expired: 'انتهت صلاحية الرمز، اطلب رمزاً جديداً',
  verification_failed: 'فشل التحقق، اطلب رمزاً جديداً',
  too_many_requests: 'محاولات كثيرة، انتظر قليلاً ثم حاول مجدداً',
  user_locked: 'الحساب مقفل مؤقتاً بسبب محاولات كثيرة',
  session_exists: 'أنت مسجّل الدخول مسبقاً',
  strategy_for_user_invalid: 'طريقة الدخول هذه غير متاحة لهذا الحساب',
  network_error: 'تعذّر الاتصال بالخادم',
};

const CLERK_FALLBACK_MESSAGE = 'تعذّر إكمال العملية، حاول مرة أخرى';

type WithCode = { code?: unknown; errors?: unknown };

/** First Clerk error code found on an error (API response errors carry an `errors` array). */
export function clerkErrorCode(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null;
  const { code, errors } = error as WithCode;
  if (Array.isArray(errors) && errors.length > 0) {
    const first = errors[0] as WithCode;
    if (typeof first.code === 'string') return first.code;
  }
  return typeof code === 'string' ? code : null;
}

/** Arabic message for a Clerk error. Never returns Clerk's English text. */
export function clerkErrorMessage(error: unknown): string {
  const code = clerkErrorCode(error);
  return (code && MESSAGES[code]) || CLERK_FALLBACK_MESSAGE;
}

/** Which form field a Clerk code belongs to, so the message shows under it. */
export function clerkErrorField(error: unknown): 'email' | 'password' | 'code' | null {
  const code = clerkErrorCode(error) ?? '';
  if (code.startsWith('form_identifier') || code === 'form_param_format_invalid') return 'email';
  if (code.startsWith('form_password')) return 'password';
  if (code === 'form_code_incorrect' || code.startsWith('verification_')) return 'code';
  return null;
}

/** Shows a Clerk error under its field when the form has that field, else as the form-level error. */
export function applyClerkError<F extends 'email' | 'password' | 'code'>(
  error: unknown,
  fields: readonly F[],
  setFieldError: (field: F, message: string) => void,
  setFormError: (message: string) => void,
) {
  const field = clerkErrorField(error);
  const message = clerkErrorMessage(error);
  const own = fields.find((f) => f === field);
  if (own) setFieldError(own, message);
  else setFormError(message);
}
