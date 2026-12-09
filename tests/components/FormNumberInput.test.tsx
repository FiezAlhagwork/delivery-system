import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { expect, it, vi } from 'vitest';
import { paymentSchema, type PaymentFormInput, type PaymentFormOutput } from '@/features/accounting/schemas';
import { Field } from '@/components/ui/Field';
import { FormNumberInput } from '@/components/ui/FormNumberInput';

function PaymentForm({ onSubmit }: { onSubmit: (values: PaymentFormOutput) => void }) {
  const form = useForm<PaymentFormInput, unknown, PaymentFormOutput>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { amount: Number.NaN, note: '' },
  });
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="المبلغ" error={form.formState.errors.amount?.message}>
        <FormNumberInput control={form.control} name="amount" step={1000} min={0} aria-label="المبلغ" />
      </Field>
      <button type="submit">حفظ</button>
    </form>
  );
}

it('shows the Arabic error under the field when empty', async () => {
  render(<PaymentForm onSubmit={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: 'حفظ' }));
  expect(await screen.findByText('أدخل مبلغاً')).toBeInTheDocument();
});

it('keeps digits only and submits a whole number', async () => {
  const onSubmit = vi.fn();
  render(<PaymentForm onSubmit={onSubmit} />);
  await userEvent.type(screen.getByRole('textbox', { name: 'المبلغ' }), '2,5a00');
  expect(screen.getByRole('textbox', { name: 'المبلغ' })).toHaveValue('2500');
  await userEvent.click(screen.getByRole('button', { name: 'زيادة' }));
  await userEvent.click(screen.getByRole('button', { name: 'حفظ' }));
  expect(onSubmit).toHaveBeenCalledWith({ amount: 3500, note: null }, expect.anything());
});
