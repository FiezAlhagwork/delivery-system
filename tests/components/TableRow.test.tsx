import { fireEvent, render, screen } from '@testing-library/react';
import Link from 'next/link';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Table, TBody, TD, TR } from '@/components/ui/Table';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

function Row({ href }: { href?: string }) {
  return (
    <Table>
      <TBody>
        <TR href={href} data-testid="row">
          <TD>
            <Link href="/orders/7">#1007</Link>
          </TD>
          <TD>
            <span>زبون</span>
          </TD>
          <TD>
            <button type="button">إجراء</button>
          </TD>
        </TR>
      </TBody>
    </Table>
  );
}

describe('TR with href', () => {
  beforeEach(() => {
    push.mockClear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens the page when any cell is clicked', () => {
    render(<Row href="/orders/7" />);
    fireEvent.click(screen.getByText('زبون'));
    expect(push).toHaveBeenCalledWith('/orders/7');
    expect(screen.getByTestId('row')).toHaveClass('cursor-pointer');
  });

  it('leaves buttons and links inside the row alone', () => {
    render(<Row href="/orders/7" />);
    fireEvent.click(screen.getByRole('button', { name: 'إجراء' }));
    fireEvent.click(screen.getByRole('link', { name: '#1007' }));
    expect(push).not.toHaveBeenCalled();
  });

  it('opens a new tab on Ctrl+click and middle click', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    render(<Row href="/orders/7" />);
    fireEvent.click(screen.getByText('زبون'), { ctrlKey: true });
    fireEvent(screen.getByText('زبون'), new MouseEvent('auxclick', { bubbles: true, button: 1 }));
    expect(open).toHaveBeenCalledTimes(2);
    expect(open).toHaveBeenCalledWith('/orders/7', '_blank', 'noopener');
    expect(push).not.toHaveBeenCalled();
  });

  it('does nothing while text is selected', () => {
    vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => '0991234567' } as Selection);
    render(<Row href="/orders/7" />);
    fireEvent.click(screen.getByText('زبون'));
    expect(push).not.toHaveBeenCalled();
  });

  it('is a plain row without href', () => {
    render(<Row />);
    fireEvent.click(screen.getByText('زبون'));
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByTestId('row')).not.toHaveClass('cursor-pointer');
  });
});
