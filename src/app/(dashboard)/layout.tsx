'use client';

import type { ReactNode } from 'react';

// Step 2 adds: GET /me gate, sidebar by role, no-access screen, RoleRoute.
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-full">{children}</div>;
}
