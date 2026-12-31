import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { SettingsForm } from '@/features/settings/components/SettingsForm';
import type { Settings } from '@/lib/api/types';

const mutate = vi.fn();
vi.mock('@/features/settings/hooks', () => ({ useUpdateSettings: () => ({ mutate, isPending: false }) }));

const settings: Settings = {
  office_name: 'E.GO',
  office_phone: null,
  office_logo_url: null,
  default_fee: 5000,
  default_office_share: 1000,
  office_share_mode: 'fixed',
  office_share_percent: 10,
  discount_mode: 'none',
  discount_amount: 0,
  discount_percent: 20,
  max_open_orders_per_captain: 2,
  work_day_start: '06:00',
  invoice_show_old_currency: false,
  alert_sound_enabled: true,
  waiting_alert_minutes: 10,
  late_alert_minutes: 60,
  updated_by: null,
  updated_at: null,
};

beforeEach(() => mutate.mockReset());

it('shows the amount for a fixed share and the percent for a percent share', async () => {
  render(<SettingsForm settings={settings} />);
  expect(screen.getByLabelText('حصة المكتب الافتراضية (ل.س جديدة)')).toBeInTheDocument();
  expect(screen.queryByLabelText('نسبة حصة المكتب من المطلوب (%)')).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('radio', { name: 'نسبة من المطلوب' }));
  expect(screen.getByLabelText('نسبة حصة المكتب من المطلوب (%)')).toHaveValue('10');
  expect(screen.queryByLabelText('حصة المكتب الافتراضية (ل.س جديدة)')).not.toBeInTheDocument();
});

it('sends only the changed fields', async () => {
  render(<SettingsForm settings={settings} />);
  await userEvent.click(screen.getByRole('radio', { name: 'نسبة من المطلوب' }));
  const percent = screen.getByLabelText('نسبة حصة المكتب من المطلوب (%)');
  await userEvent.clear(percent);
  await userEvent.type(percent, '15');
  await userEvent.click(screen.getByRole('button', { name: 'حفظ التغييرات' }));

  expect(mutate).toHaveBeenCalledTimes(1);
  expect(mutate.mock.calls[0]?.[0]).toEqual({ office_share_mode: 'percent', office_share_percent: 15 });
});

it('sends the discount mode together with its value', async () => {
  render(<SettingsForm settings={settings} />);
  expect(screen.queryByLabelText('نسبة الخصم من الأجرة (%)')).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('radio', { name: 'نسبة من الأجرة' }));
  expect(screen.getByLabelText('نسبة الخصم من الأجرة (%)')).toHaveValue('20');
  await userEvent.click(screen.getByRole('button', { name: 'حفظ التغييرات' }));

  expect(mutate.mock.calls[0]?.[0]).toEqual({ discount_mode: 'percent', discount_percent: 20 });
});
