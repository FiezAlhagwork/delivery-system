import { expect, test } from '@playwright/test';
import { createCaptain, createOrder, newMobile, stamp } from './helpers';

/** Dashboard: today's counters, the waiting queue, the captain board and the alert-sound button. */
test('the dashboard shows the queue, counters and captain board', async ({ page }) => {
  const tag = stamp();
  const captain = `كابتن لوحة ${tag}`;
  const customer = `زبون لوحة ${tag}`;

  await createCaptain(page, captain);
  const number = await createOrder(page, { mobile: newMobile('0955'), customerName: customer });

  await page.goto('/');
  await expect(page.getByRole('region', { name: /طلبات يوم العمل/ })).toBeVisible();

  await expect(page.getByRole('heading', { name: 'قائمة الانتظار' })).toBeVisible();
  const queued = page.getByRole('row').filter({ hasText: customer });
  await expect(queued.getByRole('link', { name: number, exact: true })).toBeVisible();
  await expect(queued.getByText('جديد')).toBeVisible();

  for (const column of ['متاحون', 'مشغولون', 'غائبون']) {
    await expect(page.getByRole('heading', { name: column })).toBeVisible();
  }
  await expect(page.getByText(captain).first()).toBeVisible();

  await page.getByRole('button', { name: 'تفعيل صوت التنبيه' }).click();
  await expect(page.getByText('صوت التنبيه مفعّل')).toBeAttached();
});
