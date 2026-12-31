import { ORDER_STATUS_LABELS } from '@/components/ui/StatusBadge';
import { ROLE_LABELS } from '@/config/navigation';
import type { ActivityLog } from '@/lib/api/types';
import { formatDateTime, formatMoney, formatPercent, formatWorkDay } from '@/lib/format';
import { DELIVERY_METHOD_LABELS, PRINT_TYPE_LABELS } from '@/features/orders/labels';
import { DISCOUNT_MODE_LABELS, OFFICE_SHARE_MODE_LABELS } from '@/features/settings/labels';

/** Technical keys that tell the reader nothing. */
const HIDDEN_KEYS = new Set(['id', 'created_at', 'updated_at', 'client_uuid', 'is_modified', 'clerk_id']);

/** Money fields (integer new Syrian pound). */
const MONEY_KEYS = new Set([
  'fee',
  'office_share',
  'amount',
  'balance_before',
  'default_fee',
  'default_office_share',
  'discount',
  'discount_amount',
  'amount_due',
]);

/** Whole-percent fields (0–100). */
const PERCENT_KEYS = new Set(['share_percent', 'office_share_percent', 'discount_percent']);

/** Contract enums by field, shown with the same Arabic names as the rest of the app. */
const ENUM_LABELS: Record<string, Record<string, string>> = {
  status: ORDER_STATUS_LABELS,
  delivery_method: DELIVERY_METHOD_LABELS,
  role: ROLE_LABELS,
  type: PRINT_TYPE_LABELS,
  office_share_mode: OFFICE_SHARE_MODE_LABELS,
  discount_mode: DISCOUNT_MODE_LABELS,
};

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const WORK_DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * A logged value as display text. For an id field the server sends the name it pointed to
 * (`before_text` / `after_text`); older rows have none, so the raw id shows.
 */
function show(field: string, value: unknown, text: string | null): string {
  if (text) return text;
  if (value === null || value === undefined || value === '') return '—';
  if (value === true) return 'نعم';
  if (value === false) return 'لا';
  if (typeof value === 'number' && MONEY_KEYS.has(field)) return formatMoney(value);
  if (typeof value === 'number' && PERCENT_KEYS.has(field)) return formatPercent(value);
  if (typeof value === 'string') {
    const label = ENUM_LABELS[field]?.[value];
    if (label) return label;
    if (ISO_DATE_TIME.test(value)) return formatDateTime(value);
    if (WORK_DAY.test(value)) return formatWorkDay(value);
    return value;
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

/** The changed fields as a table: field, before, after. The Arabic field label comes from the server. */
export function ChangesView({ log }: { log: ActivityLog }) {
  const changes = log.changes.filter((change) => !HIDDEN_KEYS.has(change.field));
  const onlyAfter = Object.keys(log.before ?? {}).length === 0;

  if (changes.length === 0) return <p className="text-sm text-muted">لا يوجد تفاصيل للحقول.</p>;

  return (
    <div className="overflow-x-auto rounded-md border border-border bg-surface">
      <table className="w-full text-sm">
        <thead className="bg-surface-muted text-xs text-muted">
          <tr>
            <th className="px-3 py-2 text-start font-medium">الحقل</th>
            {onlyAfter ? (
              <th className="px-3 py-2 text-start font-medium">القيمة</th>
            ) : (
              <>
                <th className="px-3 py-2 text-start font-medium">قبل</th>
                <th className="px-3 py-2 text-start font-medium">بعد</th>
              </>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {changes.map((change) => (
            <tr key={change.field}>
              <td className="px-3 py-2 whitespace-nowrap text-muted">{change.label}</td>
              {onlyAfter ? null : (
                <td className="px-3 py-2 break-all text-muted">{show(change.field, change.before, change.before_text)}</td>
              )}
              <td className="px-3 py-2 font-semibold break-all text-foreground">{show(change.field, change.after, change.after_text)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
