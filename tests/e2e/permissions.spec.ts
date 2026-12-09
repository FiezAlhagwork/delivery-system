import { expect, test } from '@playwright/test';

const MANAGER_ONLY = ['الحسابات', 'الإحصائيات', 'التقارير', 'المستخدمون', 'سجل النشاط', 'الإعدادات'];

test('staff see only the operations screens in the sidebar', async ({ page }) => {
  await page.goto('/');
  for (const label of ['الرئيسية', 'الطلبات', 'الزبائن', 'الكباتن']) {
    await expect(page.getByRole('link', { name: label })).toBeVisible();
  }
  for (const label of MANAGER_ONLY) {
    await expect(page.getByRole('link', { name: label })).toHaveCount(0);
  }
});

for (const path of ['/accounting', '/stats', '/reports', '/users', '/activity-log', '/settings']) {
  test(`staff opening ${path} directly get the forbidden screen`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByText('لا تملك صلاحية لهذه الصفحة')).toBeVisible();
  });
}
