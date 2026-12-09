import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { OrderStatus } from '@/features/orders/components/OrderStatus';

const quiet = { waiting_minutes: null, is_waiting_alert: false, late_minutes: null, is_late: false };

it('shows only the status when there is no alert', () => {
  render(<OrderStatus status="NEW" alerts={{ ...quiet, waiting_minutes: 4 }} />);
  expect(screen.getByText('جديد')).toBeInTheDocument();
  expect(screen.queryByText('بالانتظار')).not.toBeInTheDocument();
});

it('shows the waiting alert with its minutes', () => {
  render(<OrderStatus status="NEW" alerts={{ ...quiet, waiting_minutes: 12, is_waiting_alert: true }} />);
  expect(screen.getByText('بالانتظار')).toBeInTheDocument();
  expect(screen.getByText('12 د')).toBeInTheDocument();
});

it('shows late instead of waiting, in hours from 60 minutes', () => {
  render(
    <OrderStatus status="CAPTAIN_WITH" alerts={{ ...quiet, is_waiting_alert: true, late_minutes: 75, is_late: true }} />,
  );
  expect(screen.getByText('متأخر')).toBeInTheDocument();
  expect(screen.getByText('1:15 س')).toBeInTheDocument();
  expect(screen.queryByText('بالانتظار')).not.toBeInTheDocument();
});
