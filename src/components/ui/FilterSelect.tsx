'use client';

import { Field } from './Field';
import { Select, type SelectOption } from './Select';

const ALL = '__all__';

type FilterSelectProps = {
  label: string;
  options: SelectOption[];
  /** Current filter value; '' or null means no filter. */
  value: string | null;
  /** Receives null when the "all" option is picked. */
  onChange: (value: string | null) => void;
  allLabel?: string;
  error?: string;
};

/** A list filter: a labelled select with a leading "all" option that clears the filter. */
export function FilterSelect({ label, options, value, onChange, allLabel = 'الكل', error }: FilterSelectProps) {
  return (
    <Field label={label} error={error}>
      <Select
        options={[{ value: ALL, label: allLabel }, ...options]}
        value={value || ALL}
        onChange={(v) => onChange(v === ALL ? null : v)}
      />
    </Field>
  );
}
