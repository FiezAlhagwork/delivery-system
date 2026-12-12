'use client';

import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Header } from '@/components/layout/Header';
import {
  ForbiddenScreen,
  GateErrorScreen,
  GateLoading,
  NoAccessScreen,
} from '@/components/layout/NoAccessScreen';
import { Sidebar } from '@/components/layout/Sidebar';
import { findNavItem } from '@/config/navigation';
import { toApiError } from '@/lib/api/errors';
import { isAccountBlocked, useMe } from '@/lib/auth/use-me';
import { RealtimeProvider } from '@/lib/realtime/RealtimeProvider';

/**
 * The /me gate: nothing renders before GET /me resolves.
 * 403 (not authorized / inactive) → no-access page. Any other failure, 401 included, → error screen
 * with retry and sign out: auto sign-out on a rejected token would loop back here and hide the cause.
 * Then every screen is guarded by its nav permission; hiding the link is never enough.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const me = useMe();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (me.isPending) return <GateLoading />;

  if (me.isError) {
    const error = toApiError(me.error);
    if (isAccountBlocked(me.error)) return <NoAccessScreen message={error.message} />;
    return <GateErrorScreen message={error.message} onRetry={() => void me.refetch()} />;
  }

  const required = findNavItem(pathname)?.permission;
  const allowed = !required || me.data.permissions.includes(required);

  return (
    // Real-time connects only after /me succeeds, and disconnects when this unmounts.
    <RealtimeProvider userId={me.data.id}>
      {/* The content column scrolls, not the window: in RTL its scrollbar sits on the far left, away from the sidebar.
          The shell is fixed so nothing a screen renders (absolute sr-only headers, chart parts) can
          make the document taller; otherwise the wheel over the sidebar scrolls the whole page. */}
      <div className="fixed inset-0 flex overflow-hidden">
        <Sidebar me={me.data} mobileOpen={menuOpen} onMobileOpenChange={setMenuOpen} />
        <div className="scrollbar-stable flex h-full min-w-0 flex-1 flex-col overflow-y-auto">
          <Header onOpenMenu={() => setMenuOpen(true)} />
          <main className="flex-1">{allowed ? children : <ForbiddenScreen />}</main>
        </div>
      </div>
    </RealtimeProvider>
  );
}
