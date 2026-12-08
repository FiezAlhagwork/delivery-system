'use client';

import { Suspense } from 'react';
import { ReportsScreen } from '@/features/reports/screens/ReportsScreen';

export default function ReportsPage() {
  return (
    <Suspense>
      <ReportsScreen />
    </Suspense>
  );
}
