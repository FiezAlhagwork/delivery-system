import { isAxiosError } from 'axios';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

/** Generic Arabic messages. Business messages always come from the server (TDD §5.2). */
export const GENERIC_MESSAGES = {
  forbidden: 'دورك لا يسمح بهذه العملية',
  network: 'تعذّر الاتصال بالخادم',
  unknown: 'حدث خطأ غير متوقع',
} as const;

export class ApiError extends Error {
  /** 0 means no response (network error). */
  readonly status: number;
  readonly code: string | null;
  readonly fields: Record<string, string[]>;
  /** Extra data for the UI per code, e.g. `customer_id` on MOBILE_TAKEN. */
  readonly context: Record<string, unknown>;

  constructor(params: {
    status: number;
    code: string | null;
    message: string;
    fields?: Record<string, string[]>;
    context?: Record<string, unknown>;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.fields = params.fields ?? {};
    this.context = params.context ?? {};
  }

  get isNetwork() {
    return this.status === 0 || this.status >= 500;
  }
}

type ErrorBody = {
  message?: unknown;
  code?: unknown;
  errors?: unknown;
  context?: unknown;
};

const asString = (v: unknown) => (typeof v === 'string' && v.length > 0 ? v : null);

const asFields = (v: unknown): Record<string, string[]> => {
  if (!v || typeof v !== 'object') return {};
  const out: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(v)) {
    if (Array.isArray(value)) out[key] = value.filter((m): m is string => typeof m === 'string');
  }
  return out;
};

/** Turns anything thrown by axios (or elsewhere) into an ApiError with a message safe to show. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const body = (error.response?.data ?? {}) as ErrorBody;
    const serverMessage = asString(body.message);

    let message: string;
    if (status === 0 || status >= 500) message = GENERIC_MESSAGES.network;
    else if (status === 403 && !asString(body.code)) message = GENERIC_MESSAGES.forbidden;
    // 409 / 422 / /me 403 messages are Arabic by contract.
    else message = serverMessage ?? GENERIC_MESSAGES.unknown;

    return new ApiError({
      status,
      code: asString(body.code),
      message,
      fields: asFields(body.errors),
      context:
        body.context && typeof body.context === 'object' ? (body.context as Record<string, unknown>) : {},
    });
  }

  return new ApiError({ status: 0, code: null, message: GENERIC_MESSAGES.unknown });
}

/** Puts each 422 field message next to its form field. Returns true if any field was set. */
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  const apiError = toApiError(error);
  if (apiError.status !== 422) return false;

  const entries = Object.entries(apiError.fields);
  entries.forEach(([field, messages], index) => {
    const message = messages[0];
    if (message) {
      setError(field as Path<T>, { type: 'server', message }, { shouldFocus: index === 0 });
    }
  });
  return entries.length > 0;
}
