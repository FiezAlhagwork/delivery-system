import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { expect, it, vi } from 'vitest';
import { Field } from '@/components/ui/Field';
import { Textarea } from '@/components/ui/Input';
import { PhoneInput } from '@/components/ui/PhoneInput';

function NoteForm({ onSubmit }: { onSubmit: (values: { body: string }) => void }) {
  const form = useForm({ defaultValues: { body: '' } });
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="نص الطلب" error="اكتب نص الطلب">
        <Textarea {...form.register('body')} />
      </Field>
      <button type="submit">حفظ</button>
    </form>
  );
}

it('names a textarea by its Field label and marks it invalid', async () => {
  const onSubmit = vi.fn();
  render(<NoteForm onSubmit={onSubmit} />);
  const textarea = screen.getByRole('textbox', { name: 'نص الطلب' });
  expect(textarea).toHaveAttribute('aria-invalid', 'true');

  await userEvent.type(textarea, 'ربطة خبز');
  await userEvent.click(screen.getByRole('button', { name: 'حفظ' }));
  expect(onSubmit).toHaveBeenCalledWith({ body: 'ربطة خبز' }, expect.anything());
});

it('keeps a phone number left-to-right with the phone keypad', () => {
  render(
    <Field label="رقم الموبايل">
      <PhoneInput />
    </Field>,
  );
  const input = screen.getByRole('textbox', { name: 'رقم الموبايل' });
  expect(input).toHaveAttribute('dir', 'ltr');
  expect(input).toHaveAttribute('type', 'tel');
  expect(input).toHaveAttribute('inputmode', 'tel');
});
