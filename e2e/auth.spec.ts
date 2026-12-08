import { setupClerkTestingToken } from '@clerk/testing/playwright';
import { expect, test } from '@playwright/test';

test('a signed-out visitor is sent to the Arabic, right-to-left sign-in page', async ({ page }) => {
  await page.goto('/orders');
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('button', { name: 'تسجيل الدخول' })).toBeVisible();
});

test('a wrong password shows the Arabic message, never Clerk English', async ({ page }) => {
  await setupClerkTestingToken({ page });
  await page.goto('/sign-in');
  await page.getByLabel('الإيميل').fill(process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com');
  await page.getByLabel('كلمة السر', { exact: true }).fill('wrong-password-123');
  await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
  await expect(page.getByText('كلمة السر غير صحيحة')).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in/);
});
