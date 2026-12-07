'use client';

import { Settings as SettingsIcon } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { RetryButton } from '@/components/ui/QueryState';
import { AreasCard } from '../components/AreasCard';
import { CancelReasonsCard } from '../components/CancelReasonsCard';
import { LogoCard } from '../components/LogoCard';
import { SettingsForm } from '../components/SettingsForm';
import { useSettings } from '../hooks';

export function SettingsScreen() {
  const settings = useSettings();

  return (
    <PageShell className="mx-auto w-full max-w-4xl">
      {settings.isPending ? (
        <>
          <Skeleton className="h-28" />
          <Skeleton className="h-64" />
        </>
      ) : settings.isError ? (
        <Card>
          <EmptyState
            icon={<SettingsIcon />}
            title="تعذّر تحميل الإعدادات"
            action={<RetryButton onRetry={settings.refetch} />}
          />
        </Card>
      ) : (
        <>
          <LogoCard logoUrl={settings.data.office_logo_url} />
          {/* Keyed by the last change, so a save elsewhere reloads the form with fresh values. */}
          <SettingsForm key={settings.data.updated_at ?? 'initial'} settings={settings.data} />
        </>
      )}
      <CancelReasonsCard />
      <AreasCard />
    </PageShell>
  );
}
