'use client';

import { Suspense } from 'react';
import { OrdersScreen } from '@/features/orders/screens/OrdersScreen';

export default function OrdersPage() {
  return (
    <Suspense>
      <OrdersScreen />
    </Suspense>
  );
}
