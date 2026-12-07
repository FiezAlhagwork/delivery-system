'use client';

import { useParams } from 'next/navigation';
import { OrderDetailScreen } from '@/features/orders/screens/OrderDetailScreen';

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  return <OrderDetailScreen key={id} id={Number(id)} />;
}
