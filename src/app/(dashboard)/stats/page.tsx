'use client';

import { Suspense } from 'react';
import { StatsScreen } from '@/features/stats/screens/StatsScreen';

export default function StatsPage() {
  return (
    <Suspense>
      <StatsScreen />
    </Suspense>
  );
}
