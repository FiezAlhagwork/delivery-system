'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import { ChevronsUpDown, LogOut, PanelRightClose, PanelRightOpen } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/ui/Logo';
import { Menu } from '@/components/ui/Menu';
import { Sheet } from '@/components/ui/Sheet';
import { Tooltip } from '@/components/ui/Tooltip';
import { isNavActive, NAV_GROUPS, NAVIGATION, ROLE_LABELS } from '@/config/navigation';
import type { Me, Role } from '@/lib/api/types';
import { cn } from '@/lib/cn';

type SidebarProps = {
  me: Me;
  /** Mobile drawer state (below lg). */
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
};

/** Black brand sidebar. Items are filtered by permission; routes are guarded separately in the layout. */
export function Sidebar({ me, mobileOpen, onMobileOpenChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <aside
        className={cn(
          'hidden h-screen shrink-0 transition-[width] duration-200 lg:flex',
          collapsed ? 'w-18' : 'w-68',
        )}
      >
        <SidebarContent me={me} collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </aside>
      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange} title="القائمة الرئيسية" className="w-72">
        <SidebarContent me={me} collapsed={false} onNavigate={() => onMobileOpenChange(false)} />
      </Sheet>
    </>
  );
}

function SidebarContent({
  me,
  collapsed,
  onToggle,
  onNavigate,
}: {
  me: Me;
  collapsed: boolean;
  /** Collapse toggle; absent in the mobile drawer. */
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = NAVIGATION.filter((item) => !item.permission || me.permissions.includes(item.permission));
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: items.filter((item) => item.group === group.id),
  })).filter((group) => group.items.length > 0);

  const ToggleIcon = collapsed ? PanelRightOpen : PanelRightClose;
  const toggleLabel = collapsed ? 'توسيع القائمة' : 'طي القائمة';
  const toggle = onToggle ? (
    <Tooltip content={toggleLabel} side="inline-end">
      <button
        type="button"
        onClick={onToggle}
        aria-label={toggleLabel}
        className="flex size-8 items-center justify-center rounded-md text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
      >
        <ToggleIcon className="size-4.5" aria-hidden />
      </button>
    </Tooltip>
  ) : null;

  return (
    <div className="flex h-full w-full flex-col bg-sidebar text-sidebar-foreground">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center px-4',
          collapsed ? 'justify-center' : 'justify-between',
        )}
      >
        {collapsed ? <Logo variant="mark" className="h-7" title="" /> : <Logo className="h-8" title="" />}
        {collapsed ? null : toggle}
      </div>

      <nav aria-label="القائمة الرئيسية" className="scrollbar-sidebar flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4">
        {collapsed ? <div className="mb-2 flex justify-center">{toggle}</div> : null}
        {groups.map((group, index) => (
          <div key={group.id} className={cn(index > 0 && 'mt-5')}>
            {collapsed ? (
              index > 0 ? (
                <div className="mx-3 mb-3 border-t border-sidebar-border" aria-hidden />
              ) : null
            ) : (
              <p className="mb-1.5 px-3 text-xs font-semibold text-sidebar-muted">{group.label}</p>
            )}
            <ul className="flex flex-col gap-1">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = isNavActive(pathname, href);
                return (
                  <li key={href}>
                    <Tooltip content={label} side="inline-end" disabled={!collapsed}>
                      <Link
                        href={href}
                        onClick={onNavigate}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar focus-visible:outline-none',
                          collapsed && 'justify-center px-0',
                          active
                            ? 'bg-primary font-semibold text-primary-foreground shadow-card'
                            : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground',
                        )}
                      >
                        <Icon className="size-5 shrink-0" aria-hidden />
                        <span className={cn('truncate', collapsed && 'sr-only')}>{label}</span>
                      </Link>
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        <SidebarUser name={me.name} role={me.role} collapsed={collapsed} />
      </div>
    </div>
  );
}

/** Signed-in user + sign out. Our own UI; Clerk is used headless only. */
function SidebarUser({ name: meName, role, collapsed }: { name: string | null; role: Role; collapsed: boolean }) {
  const { user } = useUser();
  const { signOut } = useClerk();

  const email = user?.primaryEmailAddress?.emailAddress ?? '';
  const name = meName || user?.fullName || email;
  const initial = name.charAt(0).toUpperCase() || '؟';

  return (
    <Menu
      side="top"
      align={collapsed ? 'start' : 'end'}
      popupClassName="min-w-60"
      trigger={
        <button
          type="button"
          aria-label="حساب المستخدم"
          className={cn(
            'flex w-full items-center gap-3 rounded-md p-2 text-start transition-colors hover:bg-sidebar-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none data-[popup-open]:bg-sidebar-hover',
            collapsed && 'justify-center p-1.5',
          )}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {initial}
          </span>
          {collapsed ? null : (
            <>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold text-sidebar-foreground">{name}</span>
                <span className="text-xs text-sidebar-muted">{ROLE_LABELS[role]}</span>
              </span>
              <ChevronsUpDown className="size-4 shrink-0 text-sidebar-muted" aria-hidden />
            </>
          )}
        </button>
      }
      header={
        <div className="flex flex-col">
          <span className="text-xs text-muted">مسجّل باسم</span>
          <span className="truncate text-sm font-medium text-foreground" dir="ltr">
            {email}
          </span>
        </div>
      }
      items={[
        {
          label: 'تسجيل الخروج',
          icon: <LogOut />,
          tone: 'danger',
          onSelect: () => void signOut({ redirectUrl: '/sign-in' }),
        },
      ]}
    />
  );
}
