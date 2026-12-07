'use client';

import { MoreHorizontal, Pencil, Power, PowerOff, UserCheck, UserX } from 'lucide-react';
import { useState } from 'react';
import { IconButton } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Menu, type MenuItem } from '@/components/ui/Menu';
import { toast } from '@/components/ui/Toast';
import { toastActionError } from '@/lib/api/form-errors';
import type { CaptainWithStatus } from '@/lib/api/types';
import { usePermission } from '@/lib/auth/use-me';
import { useMarkPresent, useSetCaptainActive } from '../hooks';
import { AbsenceDialog } from './AbsenceDialog';
import { CaptainFormDialog } from './CaptainFormDialog';

/**
 * Row / profile actions. Shown by permission and by the captain's server state; the server still
 * decides (e.g. absent with an open order answers 409, shown as a toast).
 */
export function CaptainActions({ captain }: { captain: CaptainWithStatus }) {
  const { can } = usePermission();
  const [editing, setEditing] = useState(false);
  const [absenceOpen, setAbsenceOpen] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const present = useMarkPresent();
  const setActive = useSetCaptainActive();

  const isAbsentToday = captain.absence !== null && captain.absence.returned_at === null;

  const items: MenuItem[] = [];
  if (can('captains.manage')) items.push({ label: 'تعديل', icon: <Pencil />, onSelect: () => setEditing(true) });
  if (can('absences.manage') && captain.is_active) {
    items.push(
      isAbsentToday
        ? {
            label: 'تسجيل حضور',
            icon: <UserCheck />,
            onSelect: () =>
              present.mutate(captain.id, {
                onSuccess: () => toast('عاد الكابتن متاحاً', { type: 'success' }),
                onError: toastActionError,
              }),
          }
        : { label: 'تسجيل غياب اليوم', icon: <UserX />, onSelect: () => setAbsenceOpen(true) },
    );
  }
  if (can('captains.manage')) {
    items.push(
      captain.is_active
        ? { label: 'إيقاف', icon: <PowerOff />, tone: 'danger', onSelect: () => setConfirmDeactivate(true) }
        : {
            label: 'إعادة تفعيل',
            icon: <Power />,
            onSelect: () =>
              setActive.mutate(
                { id: captain.id, active: true },
                { onSuccess: () => toast('أُعيد تفعيل الكابتن', { type: 'success' }), onError: toastActionError },
              ),
          },
    );
  }

  if (items.length === 0) return null;

  return (
    <>
      <Menu
        trigger={
          <IconButton label={`إجراءات ${captain.name}`} size="sm">
            <MoreHorizontal className="size-4" />
          </IconButton>
        }
        items={items}
      />
      <CaptainFormDialog open={editing} onOpenChange={setEditing} captain={captain} />
      <AbsenceDialog captain={absenceOpen ? captain : null} onOpenChange={setAbsenceOpen} />
      <ConfirmDialog
        open={confirmDeactivate}
        onOpenChange={setConfirmDeactivate}
        title={`إيقاف ${captain.name}؟`}
        description="يختفي من قوائم الاختيار ويبقى في التقارير والحسابات. يمكن إعادة تفعيله لاحقاً."
        confirmLabel="إيقاف"
        variant="danger"
        loading={setActive.isPending}
        onConfirm={() =>
          setActive.mutate(
            { id: captain.id, active: false },
            {
              onSuccess: () => toast('أُوقف الكابتن', { type: 'success' }),
              onError: toastActionError,
              onSettled: () => setConfirmDeactivate(false),
            },
          )
        }
      />
    </>
  );
}
