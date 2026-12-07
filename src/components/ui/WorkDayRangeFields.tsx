'use client';

import { DatePicker } from './DatePicker';
import { Field } from './Field';

type Range = { from: string | null; to: string | null };

/** The "من يوم عمل / إلى يوم عمل" pair of filters. Renders two fields that sit in the parent's grid. */
export function WorkDayRangeFields({
  from,
  to,
  onChange,
  errors,
  className,
}: {
  from: string;
  to: string;
  onChange: (update: Partial<Range>) => void;
  /** Server 422 messages for `from` / `to`. */
  errors?: { from?: string; to?: string };
  className?: string;
}) {
  return (
    <>
      <Field label="من يوم عمل" error={errors?.from} className={className}>
        <DatePicker value={from} onChange={(value) => onChange({ from: value })} />
      </Field>
      <Field label="إلى يوم عمل" error={errors?.to} className={className}>
        <DatePicker value={to} onChange={(value) => onChange({ to: value })} />
      </Field>
    </>
  );
}
