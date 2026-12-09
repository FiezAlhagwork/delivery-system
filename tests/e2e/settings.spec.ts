import { expect, type Page, test } from '@playwright/test';
import { dialog, expectToast, stamp } from './helpers';

/**
 * Settings: save a value and put it back, and add an area and a cancel reason.
 * The new area and reason are switched off at the end, so the office's lists stay as they were.
 */
test.describe.configure({ mode: 'serial' });

const phoneField = (page: Page) => page.getByLabel('هاتف المكتب');

test('admin saves the office phone, then restores it', async ({ page }) => {
  await page.goto('/settings');
  const original = await phoneField(page).inputValue();
  const changed = `011${Date.now().toString().slice(-7)}`;

  await phoneField(page).fill(changed);
  await page.getByRole('button', { name: 'حفظ التغييرات' }).click();
  await expectToast(page, 'حُفظت الإعدادات');

  await page.reload();
  await expect(phoneField(page)).toHaveValue(changed);

  await phoneField(page).fill(original);
  await page.getByRole('button', { name: 'حفظ التغييرات' }).click();
  await expectToast(page, 'حُفظت الإعدادات');
  await page.reload();
  await expect(phoneField(page)).toHaveValue(original);
});

for (const list of [
  { kind: 'an area', add: 'إضافة منطقة', title: 'إضافة منطقة', field: 'اسم المنطقة', saved: 'حُفظت المنطقة', off: 'أُوقفت المنطقة', prefix: 'منطقة' },
  { kind: 'a cancel reason', add: 'إضافة سبب', title: 'إضافة سبب إلغاء', field: 'السبب', saved: 'حُفظ السبب', off: 'عُطّل السبب', prefix: 'سبب' },
]) {
  test(`admin adds ${list.kind} and switches it off`, async ({ page }) => {
    const text = `${list.prefix} تجربة ${stamp()}`;
    await page.goto('/settings');
    await page.getByRole('button', { name: list.add, exact: true }).click();
    const form = dialog(page, list.title);
    await form.getByLabel(list.field).fill(text);
    await form.getByRole('button', { name: 'حفظ' }).click();
    await expectToast(page, list.saved);

    const row = page.getByRole('listitem').filter({ hasText: text });
    await expect(row).toBeVisible();
    await row.getByRole('switch').click();
    await expectToast(page, list.off);
    await expect(row.getByRole('switch')).not.toBeChecked();
  });
}
