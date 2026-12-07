'use client';

import { useParams } from 'next/navigation';
import { CaptainDetailScreen } from '@/features/captains/screens/CaptainDetailScreen';

export default function CaptainPage() {
  const { id } = useParams<{ id: string }>();
  return <CaptainDetailScreen key={id} id={Number(id)} />;
}
