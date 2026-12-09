import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from '@/components/ui/Pagination';

describe('Pagination', () => {
  it('renders nothing for a single page without a total', () => {
    const { container } = render(<Pagination page={1} lastPage={1} onPageChange={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the range and the total', () => {
    render(<Pagination page={2} lastPage={5} perPage={25} total={120} onPageChange={vi.fn()} />);
    expect(screen.getByRole('navigation')).toHaveTextContent('عرض 26–50 من 120');
  });

  it('marks the current page and skips far pages', () => {
    render(<Pagination page={6} lastPage={12} onPageChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: '6' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getAllByText('…')).toHaveLength(2);
    expect(screen.getByRole('button', { name: '12' })).toBeInTheDocument();
  });

  it('moves between pages and disables the edges', async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} lastPage={3} onPageChange={onPageChange} />);
    expect(screen.getByRole('button', { name: 'الصفحة السابقة' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'الصفحة التالية' }));
    await userEvent.click(screen.getByRole('button', { name: '3' }));
    expect(onPageChange.mock.calls).toEqual([[2], [3]]);
  });
});
