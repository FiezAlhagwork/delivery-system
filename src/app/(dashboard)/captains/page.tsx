'use client';

import { Suspense } from 'react';
import { CaptainsScreen } from '@/features/captains/screens/CaptainsScreen';

export default function CaptainsPage() {
  return (
    <Suspense>
      <CaptainsScreen />
    </Suspense>
  );
}
