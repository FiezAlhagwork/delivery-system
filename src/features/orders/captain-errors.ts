import type { ApiError } from '@/lib/api/errors';

/** Assignment refusals that point at the chosen captain: shown under the captain field (CLAUDE.md › Errors). */
const CAPTAIN_FIELD_CODES = new Set(['CAPTAIN_LIMIT_REACHED', 'CAPTAIN_ABSENT', 'CAPTAIN_INACTIVE']);

export const isCaptainFieldError = (error: ApiError) => error.code !== null && CAPTAIN_FIELD_CODES.has(error.code);

/** The captain is busy: ask, then resend with `confirm_busy: true`. The message names his current order. */
export const needsBusyConfirm = (error: ApiError) => error.code === 'CAPTAIN_BUSY_CONFIRM_REQUIRED';
