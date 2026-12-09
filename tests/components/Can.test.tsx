import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { makeMe, renderWithQuery } from '../helpers/render';
import { Can } from '@/lib/auth/Can';

it('hides what the user may not use', () => {
  renderWithQuery(<Can permission="accounting.manage">الحسابات</Can>);
  expect(screen.queryByText('الحسابات')).not.toBeInTheDocument();
});

it('shows it when the server grants the permission', () => {
  renderWithQuery(<Can permission="accounting.manage">الحسابات</Can>, {
    me: makeMe({ role: 'admin', permissions: ['accounting.manage'] }),
  });
  expect(screen.getByText('الحسابات')).toBeInTheDocument();
});

it('reads permissions, not the role', () => {
  renderWithQuery(<Can permission="reports.view">التقارير</Can>, { me: makeMe({ role: 'admin', permissions: [] }) });
  expect(screen.queryByText('التقارير')).not.toBeInTheDocument();
});
