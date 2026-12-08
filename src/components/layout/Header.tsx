'use client';

import { Bell, BellOff, Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { findNavItem } from '@/config/navigation';
import { QuickSearch } from '@/features/search/components/QuickSearch';
import { isAlertSoundUnlocked, unlockAlertSound } from '@/lib/realtime/alert-sound';
import { useRealtimeStatus } from '@/lib/realtime/RealtimeProvider';
import { ConnectionIndicator } from './ConnectionIndicator';

function useSectionTitle() {
  return findNavItem(usePathname())?.label ?? '';
}

export function Header({
  onOpenMenu,
}: {
  /** Opens the sidebar drawer below lg. */
  onOpenMenu: () => void;
}) {
  const title = useSectionTitle();
  const connection = useRealtimeStatus();
  // Browsers allow audio only after a click, so the alert sound asks for one.
  const [soundEnabled, setSoundEnabled] = useState(isAlertSoundUnlocked);
  const enableSound = async () => setSoundEnabled(await unlockAlertSound());

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface/90 px-4 backdrop-blur lg:px-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="فتح القائمة"
          className="flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface-muted lg:hidden"
        >
          <Menu className="size-5" aria-hidden />
        </button>
        <h1 className="text-lg font-bold whitespace-nowrap text-foreground">{title}</h1>
      </div>
      <QuickSearch className="hidden md:block" />
      <div className="flex items-center gap-3">
        <ConnectionIndicator status={connection} />
        {soundEnabled ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted" title="صوت التنبيه مفعّل">
            <Bell className="size-4" />
            <span className="sr-only">صوت التنبيه مفعّل</span>
          </span>
        ) : (
          <Button variant="outline" size="sm" onClick={() => void enableSound()}>
            <BellOff className="size-4" />
            تفعيل صوت التنبيه
          </Button>
        )}
      </div>
    </header>
  );
}
