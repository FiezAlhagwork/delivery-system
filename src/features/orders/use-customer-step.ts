'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from '@/components/ui/Toast';
import { useCreateCustomerWithAddress, useCustomerLookup } from '@/features/customers/hooks';
import { handleFormError } from '@/lib/api/form-errors';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import { mobileField } from '@/lib/validation';
import { newCustomerSchema, type NewCustomerValues } from './schemas';

export const CUSTOMER_SECTION_ID = 'new-order-customer';

/**
 * Step 1 of a new order: find the customer by mobile, pick an address, or fill in a new customer.
 * `ensure()` returns the customer and address to order for, saving a new customer first.
 */
export function useCustomerStep() {
  const [mobileText, setMobileText] = useState('');
  const [mobileError, setMobileError] = useState<string>();
  // The lookup runs by itself once a complete mobile is typed (and stays on "بحث" too).
  const typed = mobileField.safeParse(useDebouncedValue(mobileText));
  const mobile = typed.success ? typed.data : null;
  const lookup = useCustomerLookup(mobile);
  const customer = lookup.data;

  const [chosenAddressId, setChosenAddressId] = useState<number | null>(null);
  const addressId = chosenAddressId ?? customer?.addresses[0]?.id ?? null;
  const [addressError, setAddressError] = useState<string>();

  const createCustomer = useCreateCustomerWithAddress();
  const newCustomer = useForm<NewCustomerValues>({
    resolver: zodResolver(newCustomerSchema),
    defaultValues: { name: '', address: '' },
  });

  // The submit button sits by the captain list, far below the customer: show why a save stopped.
  const showCustomer = (message: string) => {
    toast(message);
    document.getElementById(CUSTOMER_SECTION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const changeMobile = (text: string) => {
    setMobileText(text);
    setMobileError(undefined);
    setChosenAddressId(null);
  };

  const chooseAddress = (id: number) => {
    setChosenAddressId(id);
    setAddressError(undefined);
  };

  const findCustomer = () => {
    const parsed = mobileField.safeParse(mobileText);
    if (!parsed.success) {
      setMobileError(parsed.error.issues[0]?.message);
      return;
    }
    setMobileError(undefined);
    if (parsed.data === mobile) void lookup.refetch();
  };

  /** A new customer is saved first (customer + address); a failed order then keeps them. */
  const ensure = async (): Promise<{ customerId: number; addressId: number } | null> => {
    if (customer) {
      if (addressId === null) {
        setAddressError('اختر عنواناً أو أضف عنواناً جديداً');
        showCustomer('اختر عنواناً للزبون أولاً');
        return null;
      }
      return { customerId: customer.id, addressId };
    }
    if (!lookup.isNotFound || mobile === null) {
      const message = lookup.isFetching ? 'جارٍ البحث عن الزبون، لحظة' : 'اكتب رقم موبايل الزبون كاملاً أولاً';
      setMobileError(message);
      showCustomer(message);
      return null;
    }
    if (!(await newCustomer.trigger())) {
      showCustomer('أكمل اسم الزبون الجديد وعنوانه');
      return null;
    }
    const values = newCustomer.getValues();
    try {
      const created = await createCustomer.mutateAsync({
        customer: { name: values.name, mobile },
        address: { text: values.address },
      });
      setChosenAddressId(created.address.id);
      return { customerId: created.customer.id, addressId: created.address.id };
    } catch (error) {
      handleFormError(error, newCustomer.setError);
      return null;
    }
  };

  return {
    mobileText,
    mobileError,
    changeMobile,
    findCustomer,
    lookup,
    customer,
    addressId,
    addressError,
    setAddressError,
    chooseAddress,
    newCustomer,
    ensure,
    saving: createCustomer.isPending,
  };
}

export type CustomerStep = ReturnType<typeof useCustomerStep>;
