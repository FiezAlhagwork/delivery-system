'use client';

import type { ReactNode } from 'react';
import type { Permission } from '@/lib/api/types';
import { usePermission } from './use-me';

/** Renders children only if the signed-in user has the permission. Hides, never disables. */
export function Can({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { can } = usePermission();
  return can(permission) ? children : null;
}
