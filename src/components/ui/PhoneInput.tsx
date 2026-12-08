'use client';

import { Phone } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Input } from './Input';

/** Mobile number field: LTR, phone keypad, phone icon. Normalize with normalizePhone() before submit. */
export function PhoneInput(props: Omit<ComponentProps<typeof Input>, 'type' | 'dir' | 'startIcon' | 'inputMode'>) {
  return <Input autoComplete="off" {...props} type="tel" inputMode="tel" dir="ltr" startIcon={<Phone />} />;
}
