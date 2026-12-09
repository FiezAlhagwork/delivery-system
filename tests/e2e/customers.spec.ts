import { expect, test } from '@playwright/test';
import { dialog, expectToast, intlMobile, newMobile, pickFirst, stamp } from './helpers';

/** Customers screen: add, find by +963 number, edit, add an address, hide it. */
test.describe.configure({ mode: 'serial' });

test('admin manages a customer and their addresses', async ({ page }) => {
  const tag = stamp();
  const name = `زبون ${tag}`;
  const renamed = `زبون معدّل ${tag}`;
  const mobile = newMobile('0966');
  const address = `ركن الدين، شارع ${tag}`;

  await test.step('add a customer', async () => {
    await page.goto('/customers');
    await page.getByRole('button', { name: 'إضافة زبون' }).click();
    const form = dialog(page, 'إضافة زبون');
    await form.getByLabel('الاسم').fill(name);
    await form.getByLabel('رقم الموبايل').fill(mobile);
    await form.getByRole('button', { name: 'إضافة' }).click();
    await expectToast(page, 'أُضيف الزبون');
  });

  await test.step('find them by number typed as +963, and open the profile', async () => {
    await page.goto('/customers');
    await page.getByPlaceholder('ابحث بالاسم أو الرقم').fill(intlMobile(mobile));
    // Wait for the debounced search to land in the URL before clicking, or it replaces the page.
    await expect(page).toHaveURL(/q=/);
    await expect(page.getByRole('row')).toHaveCount(2);
    await page.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(/\/customers\/\d+$/);
    await expect(page.getByText(mobile)).toBeVisible();
  });

  await test.step('edit the name', async () => {
    await page.getByRole('button', { name: 'تعديل' }).click();
    const form = dialog(page, 'تعديل الزبون');
    await form.getByLabel('الاسم').fill(renamed);
    await form.getByRole('button', { name: 'حفظ' }).click();
    await expectToast(page, 'حُفظ الزبون');
    await expect(page.getByRole('heading', { name: renamed })).toBeVisible();
  });

  await test.step('add an address', async () => {
    await page.getByRole('button', { name: 'إضافة عنوان' }).click();
    const form = dialog(page, 'إضافة عنوان');
    await form.getByLabel('التسمية').fill('بيت');
    await pickFirst(form, page, /المنطقة/);
    await form.getByLabel('العنوان').fill(address);
    await form.getByRole('button', { name: 'إضافة' }).click();
    await expectToast(page, 'أُضيف العنوان');
    await expect(page.getByText(address)).toBeVisible();
  });

  await test.step('hide the address: only shown with «إظهار المخفية»', async () => {
    await page.getByRole('button', { name: 'إجراءات العنوان' }).first().click();
    await page.getByRole('menuitem', { name: 'إخفاء' }).click();
    await dialog(page, 'إخفاء العنوان؟').getByRole('button', { name: 'إخفاء' }).click();
    await expect(page.getByText(address)).toHaveCount(0);

    await page.getByRole('switch', { name: 'إظهار المخفية' }).click();
    await expect(page.getByText(address)).toBeVisible();
    await expect(page.getByText('مخفي', { exact: true })).toBeVisible();
  });
});
