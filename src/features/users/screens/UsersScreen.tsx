'use client';

import { MoreHorizontal, Pencil, Plus, Power, PowerOff, UserCog } from 'lucide-react';
import { useState } from 'react';
import { PageShell } from '@/components/layout/PageShell';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/QueryState';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Menu, type MenuItem } from '@/components/ui/Menu';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { ROLE_LABELS } from '@/config/navigation';
import { actionCallbacks } from '@/lib/api/form-errors';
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
        <QueryState
          query={users}
          icon={<UserCog />}
          errorTitle="تعذّر تحميل المستخدمين"
          isEmpty={(list) => list.length === 0}
          emptyTitle="لا يوجد مستخدمون"
          rows={4}
        >
          {(list) => (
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
                {list.map((user) => (
                  <UserRow key={user.id} user={user} />
                ))}
              </TBody>
            </Table>
          )}
        </QueryState>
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
          onSelect: () => setActive.mutate({ id: user.id, active: true }, actionCallbacks('أُعيد تفعيل الحساب')),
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
              actionCallbacks('أُوقف الحساب', () => setConfirmDeactivate(false)),
            )
          }
        />
      </TD>
    </TR>
  );
}
