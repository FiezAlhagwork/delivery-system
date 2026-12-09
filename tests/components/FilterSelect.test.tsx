import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { FilterSelect } from '@/components/ui/FilterSelect';

const options = [
  { value: 'NEW', label: 'جديد' },
  { value: 'DELIVERED', label: 'تم التسليم' },
];

it('shows «الكل» when there is no filter', () => {
  render(<FilterSelect label="الحالة" options={options} value={null} onChange={vi.fn()} />);
  expect(screen.getByRole('combobox')).toHaveTextContent('الكل');
});

it('sends the picked value, and null for «الكل»', async () => {
  const onChange = vi.fn();
  render(<FilterSelect label="الحالة" options={options} value="NEW" onChange={onChange} />);
  expect(screen.getByRole('combobox')).toHaveTextContent('جديد');

  await userEvent.click(screen.getByRole('combobox'));
  await userEvent.click(await screen.findByRole('option', { name: 'تم التسليم' }));
  expect(onChange).toHaveBeenLastCalledWith('DELIVERED');

  await userEvent.click(screen.getByRole('combobox'));
  await userEvent.click(await screen.findByRole('option', { name: 'الكل' }));
  expect(onChange).toHaveBeenLastCalledWith(null);
});
