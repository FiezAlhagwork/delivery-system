'use client';

import { useParams } from 'next/navigation';
import { AccountDetailScreen } from '@/features/accounting/screens/AccountDetailScreen';

export default function CaptainAccountPage() {
  const { id } = useParams<{ id: string }>();
  return <AccountDetailScreen key={id} captainId={Number(id)} />;
}
