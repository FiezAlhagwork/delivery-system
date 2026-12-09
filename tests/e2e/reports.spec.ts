import { expect, test } from '@playwright/test';

/** Reports: each of the four reports opens without an error, and Excel export downloads a file. */
const TABS = ['الطلبات', 'الإلغاءات', 'الغياب', 'الدفعات'];

test('every report opens and exports to Excel', async ({ page }) => {
  await page.goto('/reports');
  const tabs = page.getByRole('tablist', { name: 'نوع التقرير' });

  for (const tab of TABS) {
    await tabs.getByRole('tab', { name: tab }).click();
    await expect(tabs.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText(/تعذّر/)).toHaveCount(0);

    const download = page.waitForEvent('download', { timeout: 30_000 });
    await page.getByRole('button', { name: 'تصدير Excel' }).click();
    expect((await download).suggestedFilename()).toMatch(/\.xlsx$/);
  }
});
