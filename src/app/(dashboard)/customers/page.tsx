'use client';

import { Suspense } from 'react';
import { CustomersScreen } from '@/features/customers/screens/CustomersScreen';

export default function CustomersPage() {
  return (
    <Suspense>
      <CustomersScreen />
    </Suspense>
  );
}
