'use client';

import { MoreHorizontal, Pencil, Plus, Power, PowerOff, UserCog } from 'lucide-react';
import { useState } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Menu, type MenuItem } from '@/components/ui/Menu';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { toast } from '@/components/ui/Toast';
import { ROLE_LABELS } from '@/config/navigation';
import { toastActionError } from '@/lib/api/form-errors';
import type { User } from '@/lib/api/types';
import { useMe } from '@/lib/auth/use-me';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import { UserFormDialog } from '../components/UserFormDialog';
import { useSetUserActive, useUsers } from '../hooks';

export function UsersScreen() {
  const users = useUsers();
  const [adding, setAdding] = useState(false);

  return (
    <PageShell
      description="من يملك صلاحية الدخول. كل موظف ينشئ حسابه بنفسه بالإيميل المضاف هنا."
      actions={
        <Button onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden />
          إضافة مستخدم
        </Button>
      }
    >
      <Card>
        {users.isPending ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : users.isError ? (
          <EmptyState
            icon={<UserCog />}
            title="تعذّر تحميل المستخدمين"
            action={
              <Button variant="outline" onClick={() => void users.refetch()}>
                إعادة المحاولة
              </Button>
            }
          />
        ) : users.data.length === 0 ? (
          <EmptyState icon={<UserCog />} title="لا يوجد مستخدمون" />
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>المستخدم</TH>
                <TH>الإيميل</TH>
                <TH>الدور</TH>
                <TH>الحالة</TH>
                <TH>أُضيف</TH>
                <TH className="w-12">
                  <span className="sr-only">إجراءات</span>
                </TH>
              </tr>
            </THead>
            <TBody>
              {users.data.map((user) => (
                <UserRow key={user.id} user={user} />
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <UserFormDialog open={adding} onOpenChange={setAdding} />
    </PageShell>
  );
}

function UserRow({ user }: { user: User }) {
  const { data: me } = useMe();
  const isMe = me?.id === user.id;
  const [editing, setEditing] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const setActive = useSetUserActive();

  const items: MenuItem[] = [{ label: 'تعديل', icon: <Pencil />, onSelect: () => setEditing(true) }];
  // The server refuses LAST_ACTIVE_ADMIN / SELF_DEACTIVATION; the menu only reflects the current state.
  items.push(
    user.is_active
      ? { label: 'إيقاف', icon: <PowerOff />, tone: 'danger', onSelect: () => setConfirmDeactivate(true) }
      : {
          label: 'إعادة تفعيل',
          icon: <Power />,
          onSelect: () =>
            setActive.mutate(
              { id: user.id, active: true },
              { onSuccess: () => toast('أُعيد تفعيل الحساب', { type: 'success' }), onError: toastActionError },
            ),
        },
  );

  return (
    <TR>
      <TD label="المستخدم" className={cn(!user.is_active && 'opacity-60')}>
        <span className="font-semibold whitespace-nowrap">
          {user.name ?? '—'}
          {isMe ? <span className="ms-2 text-xs font-normal text-muted">(أنت)</span> : null}
        </span>
      </TD>
      <TD label="الإيميل" className={cn('text-muted', !user.is_active && 'opacity-60')}>
        <span dir="ltr">{user.email}</span>
      </TD>
      <TD label="الدور">
        <Badge tone={user.role === 'admin' ? 'dark' : 'neutral'}>{ROLE_LABELS[user.role]}</Badge>
      </TD>
      <TD label="الحالة">
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={user.is_active ? 'success' : 'danger'}>{user.is_active ? 'فعّال' : 'موقوف'}</Badge>
          {user.has_signed_in ? null : <Badge tone="info">لم يدخل بعد</Badge>}
        </div>
      </TD>
      <TD label="أُضيف" className="whitespace-nowrap text-muted">{formatDate(user.created_at)}</TD>
      <TD>
        <Menu
          trigger={
            <IconButton label={`إجراءات ${user.name ?? user.email}`} size="sm">
              <MoreHorizontal className="size-4" />
            </IconButton>
          }
          items={items}
        />
        <UserFormDialog open={editing} onOpenChange={setEditing} user={user} />
        <ConfirmDialog
          open={confirmDeactivate}
          onOpenChange={setConfirmDeactivate}
          title={`إيقاف حساب ${user.name ?? user.email}؟`}
          description="يخرج من النظام فوراً على كل الأجهزة. يمكن إعادة تفعيله لاحقاً."
          confirmLabel="إيقاف"
          variant="danger"
          loading={setActive.isPending}
          onConfirm={() =>
            setActive.mutate(
              { id: user.id, active: false },
              {
                onSuccess: () => toast('أُوقف الحساب', { type: 'success' }),
                onError: toastActionError,
                onSettled: () => setConfirmDeactivate(false),
              },
            )
          }
        />
      </TD>
    </TR>
  );
}
