'use client';

import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { NumberInput, type NumberInputProps } from './NumberInput';

type FormNumberInputProps<T extends FieldValues, C, O> = Omit<NumberInputProps, 'value' | 'onChange' | 'onBlur' | 'name'> & {
  control: Control<T, C, O>;
  name: FieldPath<T>;
};

/** NumberInput wired to a react-hook-form field (money, counts, minutes). */
export function FormNumberInput<T extends FieldValues, C = unknown, O = T>({
  control,
  name,
  ...props
}: FormNumberInputProps<T, C, O>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <NumberInput
          {...props}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          name={field.name}
        />
      )}
    />
  );
}
