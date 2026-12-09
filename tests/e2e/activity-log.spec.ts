import { expect, test } from '@playwright/test';
import { createCaptain, createOrder, dialog, newMobile, openOrder, stamp } from './helpers';

/** Activity log: what we just did to an order is recorded, and the order-number filter finds it. */
test('the activity log records actions on an order', async ({ page }) => {
  const tag = stamp();
  const captain = `كابتن سجل ${tag}`;
  await createCaptain(page, captain);
  const number = await createOrder(page, { mobile: newMobile('0955'), customerName: `زبون سجل ${tag}` });

  await openOrder(page, number);
  await page.getByRole('button', { name: 'إسناد لكابتن' }).click();
  const assign = dialog(page, `إسناد الطلب #${number}`);
  await assign.getByRole('radio', { name: new RegExp(captain) }).click();
  await assign.getByRole('button', { name: 'إسناد', exact: true }).click();
  await expect(assign).toBeHidden();

  await page.goto(`/activity-log?order=${number}`);
  await expect(page.getByRole('main').getByRole('textbox', { name: 'رقم الطلب', exact: true })).toHaveValue(number);
  const rows = page.getByRole('row');
  // Header + at least "created" and "assigned".
  await expect.poll(() => rows.count()).toBeGreaterThanOrEqual(3);
  await expect(page.getByText(/تعذّر/)).toHaveCount(0);
});
