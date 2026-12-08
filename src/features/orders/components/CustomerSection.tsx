'use client';

import { Search, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Input, Textarea } from '@/components/ui/Input';
import { PhoneInput } from '@/components/ui/PhoneInput';
import { toApiError } from '@/lib/api/errors';
import { CUSTOMER_SECTION_ID, type CustomerStep } from '../use-customer-step';
import { CustomerAddressPicker } from './CustomerAddressPicker';

/** "1. الزبون" card of the new-order screen; state lives in useCustomerStep. */
export function CustomerSection({ step }: { step: CustomerStep }) {
  const { lookup, customer, newCustomer } = step;
  const newErrors = newCustomer.formState.errors;

  return (
    <Card id={CUSTOMER_SECTION_ID}>
      <CardHeader title="1. الزبون" />
      <CardBody className="flex flex-col gap-4">
        <Field label="رقم الموبايل" required error={step.mobileError}>
          <div className="flex gap-2">
            <PhoneInput
              value={step.mobileText}
              onChange={(e) => step.changeMobile(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  step.findCustomer();
                }
              }}
              placeholder="0944123456"
              autoFocus
            />
            <Button type="button" variant="secondary" onClick={step.findCustomer} loading={lookup.isFetching}>
              <Search className="size-4" aria-hidden />
              بحث
            </Button>
          </div>
        </Field>

        {customer ? (
          <CustomerAddressPicker
            customer={customer}
            addressId={step.addressId}
            onAddressChange={step.chooseAddress}
            error={step.addressError}
          />
        ) : lookup.isNotFound ? (
          <div className="flex flex-col gap-4 rounded-lg border border-dashed border-border-strong p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <UserPlus className="size-4" aria-hidden />
              زبون جديد، أدخل اسمه وعنوانه
            </p>
            <Field label="الاسم" required error={newErrors.name?.message}>
              <Input {...newCustomer.register('name')} autoComplete="off" />
            </Field>
            <Field label="العنوان" required error={newErrors.address?.message}>
              <Textarea {...newCustomer.register('address')} rows={2} placeholder="الحي، الشارع، البناء، الطابق" />
            </Field>
          </div>
        ) : lookup.isError ? (
          <p className="text-sm text-danger">{toApiError(lookup.error).message}</p>
        ) : null}
      </CardBody>
    </Card>
  );
}
