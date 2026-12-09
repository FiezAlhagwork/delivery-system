import { expect, test } from '@playwright/test';
import { dialog, expectToast, rowAction, stamp } from './helpers';

/** Users: add a permission record (email + role), change the role, stop and reactivate the account. */
test.describe.configure({ mode: 'serial' });

test('admin adds a user, changes the role and stops the account', async ({ page }) => {
  const email = `e2e.${stamp()}@example.com`;
  const row = () => page.getByRole('row').filter({ hasText: email });

  await test.step('add a staff user: not signed in yet', async () => {
    await page.goto('/users');
    await page.getByRole('button', { name: 'إضافة مستخدم' }).click();
    const form = dialog(page, 'إضافة مستخدم');
    await form.getByLabel('الإيميل').fill(email);
    await form.getByRole('button', { name: 'إضافة' }).click();
    await expect(form).toBeHidden();
    await expect(row().getByText('موظف')).toBeVisible();
    await expect(row().getByText('لم يدخل بعد')).toBeVisible();
  });

  await test.step('make them a manager', async () => {
    await rowAction(page, email, 'تعديل');
    const form = dialog(page, 'تعديل المستخدم');
    await form.getByRole('combobox', { name: /الدور/ }).click();
    await page.getByRole('option', { name: 'مدير' }).click();
    await form.getByRole('button', { name: 'حفظ' }).click();
    await expect(form).toBeHidden();
    await expect(row().getByText('مدير')).toBeVisible();
  });

  await test.step('stop the account', async () => {
    await rowAction(page, email, 'إيقاف');
    await dialog(page, `إيقاف حساب ${email}؟`).getByRole('button', { name: 'إيقاف' }).click();
    await expectToast(page, 'أُوقف الحساب');
    await expect(row().getByText('موقوف')).toBeVisible();
  });

  await test.step('reactivate, then stop again so the test account cannot be used', async () => {
    await rowAction(page, email, 'إعادة تفعيل');
    await expectToast(page, 'أُعيد تفعيل الحساب');
    await expect(row().getByText('فعّال')).toBeVisible();
    await rowAction(page, email, 'إيقاف');
    await dialog(page, `إيقاف حساب ${email}؟`).getByRole('button', { name: 'إيقاف' }).click();
    await expect(row().getByText('موقوف')).toBeVisible();
  });
});
