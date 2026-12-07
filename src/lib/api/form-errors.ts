import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toast } from '@/components/ui/Toast';
import { applyFieldErrors, toApiError, type ApiError } from './errors';
import type { ErrorCode } from './types';

/** 403 and network errors are already toasted by the query client (lib/query-client.ts). */
const handledGlobally = (error: ApiError) => error.status === 403 || error.isNetwork;

/**
 * For actions without a form (absent, deactivate...): shows the server's Arabic message.
 * Returns the ApiError so the caller can react to its code.
 */
export function toastActionError(error: unknown): ApiError {
  const apiError = toApiError(error);
  if (!handledGlobally(apiError)) toast(apiError.message);
  return apiError;
}

/**
 * `mutate` options for an action without a form: a success toast, the server message on failure,
 * and `onSettled` (usually closing the confirm dialog) either way.
 */
export function actionCallbacks(success: string, onSettled?: () => void) {
  return {
    onSuccess: () => toast(success, { type: 'success' }),
    onError: toastActionError,
    onSettled,
  };
}

/**
 * For forms: 422 messages go next to their fields; a business code listed in `fieldByCode` goes
 * under that field (e.g. MOBILE_TAKEN → mobile); anything else is a toast.
 */
export function handleFormError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldByCode: Partial<Record<ErrorCode, Path<T>>> = {},
): ApiError {
  const apiError = toApiError(error);
  if (applyFieldErrors(error, setError)) return apiError;

  const field = apiError.code ? fieldByCode[apiError.code as ErrorCode] : undefined;
  if (field) {
    setError(field, { type: 'server', message: apiError.message }, { shouldFocus: true });
    return apiError;
  }

  if (!handledGlobally(apiError)) toast(apiError.message);
  return apiError;
}
