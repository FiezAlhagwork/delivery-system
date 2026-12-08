import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import type { Me, Permission } from '@/lib/api/types';
import { authKeys } from '@/lib/auth/keys';

export const staffPermissions: Permission[] = [
  'orders.manage',
  'orders.deliver',
  'orders.edit_fee',
  'invoices.print',
  'customers.manage',
  'absences.manage',
];

export const makeMe = (overrides: Partial<Me> = {}): Me => ({
  id: 1,
  name: 'موظف',
  email: 'staff@office.test',
  role: 'staff',
  permissions: staffPermissions,
  ...overrides,
});

/** Renders inside a QueryClientProvider, with GET /me already answered (no network). */
export function renderWithQuery(ui: ReactElement, { me = makeMe() }: { me?: Me } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(authKeys.me, me);
  return { client, ...render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>) };
}
