'use client';

import { Suspense } from 'react';
import { ActivityLogScreen } from '@/features/activity-log/screens/ActivityLogScreen';

export default function ActivityLogPage() {
  return (
    <Suspense>
      <ActivityLogScreen />
    </Suspense>
  );
}
