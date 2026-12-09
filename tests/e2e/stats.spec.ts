import { expect, test } from '@playwright/test';

/** Stats: the screen loads its numbers and charts, and the period presets switch it. */
test('the stats screen shows numbers and charts for a period', async ({ page }) => {
  await page.goto('/stats');
  for (const title of ['الطلبات يومياً', 'الكباتن الآن', 'الزبائن في الفترة', 'أكثر الزبائن طلباً']) {
    await expect(page.getByText(title).first()).toBeVisible();
  }

  const presets = page.getByRole('group', { name: 'فترة جاهزة' });
  const enabled = presets.getByRole('button').and(page.locator(':enabled'));
  await enabled.last().click();
  await expect(enabled.last()).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/from=/);
  await expect(page.getByText('تعذّر تحميل الإحصائيات')).toHaveCount(0);
  await expect(page.getByText('الطلبات يومياً').first()).toBeVisible();
});
