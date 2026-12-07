'use client';

import { useParams } from 'next/navigation';
import { CustomerDetailScreen } from '@/features/customers/screens/CustomerDetailScreen';

export default function CustomerPage() {
  const { id } = useParams<{ id: string }>();
  return <CustomerDetailScreen key={id} id={Number(id)} />;
}
