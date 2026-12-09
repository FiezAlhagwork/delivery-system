import { expect, test } from '@playwright/test';
import { createCaptain, dialog, expectToast, rowAction, stamp } from './helpers';

/** Captains screen: add, edit, absent today and back, the dashboard board, profile, stop and reactivate. */
test.describe.configure({ mode: 'serial' });

test('admin manages a captain from adding to stopping', async ({ page }) => {
  const tag = stamp();
  const name = `كابتن ${tag}`;
  const renamed = `كابتن معدّل ${tag}`;

  await test.step('add a captain: shows as available', async () => {
    await createCaptain(page, name);
    const row = page.getByRole('row').filter({ hasText: name });
    await expect(row.getByText('متاح')).toBeVisible();
  });

  await test.step('edit the name', async () => {
    await rowAction(page, name, 'تعديل');
    const form = dialog(page, 'تعديل الكابتن');
    await form.getByLabel('الاسم').fill(renamed);
    await form.getByRole('button', { name: 'حفظ' }).click();
    await expectToast(page, 'حُفظ الكابتن');
    await expect(page.getByRole('link', { name: renamed, exact: true })).toBeVisible();
  });

  await test.step('mark absent today: absent on the dashboard board', async () => {
    await rowAction(page, renamed, 'تسجيل غياب اليوم');
    const form = dialog(page, `تسجيل ${renamed} غائباً اليوم`);
    await form.getByLabel('ملاحظة').fill('إجازة');
    await form.getByRole('button', { name: 'تسجيل الغياب' }).click();
    await expectToast(page, 'سُجّل الغياب');
    await expect(page.getByRole('row').filter({ hasText: renamed }).getByText('غائب')).toBeVisible();

    await page.goto('/');
    await expect(page.getByText(renamed).first()).toBeVisible();
  });

  await test.step('mark present again', async () => {
    await page.goto('/captains');
    await rowAction(page, renamed, 'تسجيل حضور');
    await expectToast(page, 'عاد الكابتن متاحاً');
    await expect(page.getByRole('row').filter({ hasText: renamed }).getByText('متاح')).toBeVisible();
  });

  await test.step('open the captain profile', async () => {
    await page.getByRole('link', { name: renamed, exact: true }).click();
    await expect(page).toHaveURL(/\/captains\/\d+$/);
    await expect(page.getByText(renamed).first()).toBeVisible();
  });

  await test.step('stop the captain: hidden unless «إظهار الموقوفين»', async () => {
    await page.goto('/captains');
    await rowAction(page, renamed, 'إيقاف');
    await dialog(page, `إيقاف ${renamed}؟`).getByRole('button', { name: 'إيقاف' }).click();
    await expectToast(page, 'أُوقف الكابتن');
    await expect(page.getByRole('link', { name: renamed, exact: true })).toHaveCount(0);

    await page.getByRole('switch', { name: 'إظهار الموقوفين' }).click();
    await expect(page.getByRole('link', { name: renamed, exact: true })).toBeVisible();
  });

  await test.step('reactivate, then stop again to leave the board clean', async () => {
    await rowAction(page, renamed, 'إعادة تفعيل');
    await expectToast(page, 'أُعيد تفعيل الكابتن');
    await rowAction(page, renamed, 'إيقاف');
    await dialog(page, `إيقاف ${renamed}؟`).getByRole('button', { name: 'إيقاف' }).click();
    await expectToast(page, 'أُوقف الكابتن');
  });
});
