import {
  Calculator,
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

export type Role = 'manager' | 'employee';

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
};

/** Sidebar items. Routes are also guarded by <RoleRoute>; hiding a link is never enough. TDD §7 wins. */
export const NAVIGATION: NavItem[] = [
  { href: '/', label: 'الرئيسية', icon: LayoutDashboard, roles: ['manager', 'employee'] },
  { href: '/orders', label: 'الطلبات', icon: ClipboardList, roles: ['manager', 'employee'] },
  { href: '/customers', label: 'الزبائن', icon: Users, roles: ['manager', 'employee'] },
  { href: '/captains', label: 'الكباتن', icon: Truck, roles: ['manager', 'employee'] },
  { href: '/accounting', label: 'الحسابات', icon: Calculator, roles: ['manager'] },
  { href: '/reports', label: 'التقارير', icon: FileBarChart, roles: ['manager'] },
  { href: '/users', label: 'المستخدمون', icon: UserCog, roles: ['manager'] },
  { href: '/activity-log', label: 'سجل النشاط', icon: History, roles: ['manager'] },
  { href: '/settings', label: 'الإعدادات', icon: Settings, roles: ['manager'] },
];
