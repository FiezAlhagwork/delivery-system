import {
  Calculator,
  ChartColumn,
  ClipboardList,
  FileBarChart,
  History,
  LayoutDashboard,
  type LucideIcon,
  Settings,
  Truck,
  UserCog,
  Users,
} from 'lucide-react';
import type { Permission, Role } from '@/lib/api/types';

export const ROLE_LABELS: Record<Role, string> = { admin: 'مدير', staff: 'موظف' };

export type NavGroup = 'operations' | 'management' | 'system';

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Needed to see and open the screen. None: every signed-in user. */
  permission?: Permission;
  group: NavGroup;
};

/** Sidebar sections, in display order. A section with no visible item is hidden. */
export const NAV_GROUPS: { id: NavGroup; label: string }[] = [
  { id: 'operations', label: 'العمليات' },
  { id: 'management', label: 'الإدارة' },
  { id: 'system', label: 'النظام' },
];

/**
 * Sidebar items. Routes are also guarded in (dashboard)/layout.tsx; hiding a link is never enough.
 * Permissions come from GET /me (server matrix, SRS §4.2).
 */
export const NAVIGATION: NavItem[] = [
  { href: '/', label: 'الرئيسية', icon: LayoutDashboard, group: 'operations' },
  { href: '/orders', label: 'الطلبات', icon: ClipboardList, group: 'operations' },
  { href: '/customers', label: 'الزبائن', icon: Users, group: 'operations' },
  { href: '/captains', label: 'الكباتن', icon: Truck, group: 'operations' },
  { href: '/accounting', label: 'الحسابات', icon: Calculator, permission: 'accounting.manage', group: 'management' },
  { href: '/stats', label: 'الإحصائيات', icon: ChartColumn, permission: 'reports.view', group: 'management' },
  { href: '/reports', label: 'التقارير', icon: FileBarChart, permission: 'reports.view', group: 'management' },
  { href: '/users', label: 'المستخدمون', icon: UserCog, permission: 'users.manage', group: 'system' },
  { href: '/activity-log', label: 'سجل النشاط', icon: History, permission: 'activity_logs.view', group: 'system' },
  { href: '/settings', label: 'الإعدادات', icon: Settings, permission: 'settings.manage', group: 'system' },
];

const matches = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

/** The nav item a path belongs to (longest match), for titles and route guards. */
export const findNavItem = (pathname: string) =>
  NAVIGATION.filter((item) => matches(pathname, item.href)).sort((a, b) => b.href.length - a.href.length)[0];

export const isNavActive = matches;
