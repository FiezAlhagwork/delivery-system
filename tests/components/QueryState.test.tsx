import type { UseQueryResult } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { QueryState } from '@/components/ui/QueryState';

const query = (state: Partial<UseQueryResult<string[]>>) =>
  ({ isPending: false, isError: false, isPlaceholderData: false, data: undefined, refetch: vi.fn(), ...state }) as UseQueryResult<
    string[]
  >;

const renderState = (q: UseQueryResult<string[]>) =>
  render(
    <QueryState query={q} icon={null} errorTitle="تعذّر تحميل الطلبات" isEmpty={(d) => d.length === 0} emptyTitle="لا يوجد طلبات">
      {(data) => <p>{data.join('، ')}</p>}
    </QueryState>,
  );

describe('QueryState', () => {
  it('shows the error with a retry that refetches', async () => {
    const q = query({ isError: true });
    renderState(q);
    expect(screen.getByText('تعذّر تحميل الطلبات')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(q.refetch).toHaveBeenCalled();
  });

  it('shows the empty state', () => {
    renderState(query({ data: [] }));
    expect(screen.getByText('لا يوجد طلبات')).toBeInTheDocument();
  });

  it('renders the data, dimmed while the previous page shows', () => {
    renderState(query({ data: ['1001', '1002'], isPlaceholderData: true }));
    const content = screen.getByText('1001، 1002');
    expect(content.parentElement).toHaveClass('opacity-60');
  });

  it('shows skeletons while loading', () => {
    const { container } = renderState(query({ isPending: true }));
    expect(screen.queryByText('لا يوجد طلبات')).not.toBeInTheDocument();
    expect(container.firstChild?.childNodes.length).toBe(5);
  });
});
