import { expect, test } from '@playwright/test';

/**
 * The office's main day: add a captain, take a call from a new customer, queue the order,
 * assign it, download the invoice PDF, mark it delivered, and find the customer by phone.
 * Every run uses fresh names and numbers, so it never clashes with existing data.
 */
const stamp = Date.now().toString().slice(-8);
const captainName = `كابتن تجربة ${stamp}`;
const customerName = `زبون تجربة ${stamp}`;
const captainMobile = `093${stamp.slice(-7)}`;
const customerLocal = `0955${stamp.slice(-6)}`;
const customerIntl = `+963 ${customerLocal.slice(1, 4)} ${customerLocal.slice(4)}`;

test.describe.configure({ mode: 'serial' });

test('admin runs an order from the call to delivery', async ({ page }) => {
  await test.step('add a captain', async () => {
    await page.goto('/captains');
    await page.getByRole('button', { name: 'إضافة كابتن' }).click();
    // Toasts are dialogs too, so dialogs are found by their title.
    const dialog = page.getByRole('dialog', { name: 'إضافة كابتن' });
    await dialog.getByLabel('الاسم').fill(captainName);
    await dialog.getByLabel('رقم الموبايل').fill(captainMobile);
    await dialog.getByRole('button', { name: 'إضافة' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(captainName).first()).toBeVisible();
  });

  let orderNumber = '';

  await test.step('new order for a new customer, left in the queue', async () => {
    await page.goto('/orders/new');
    await page.getByLabel('رقم الموبايل').fill(customerIntl);
    await page.getByRole('button', { name: 'بحث' }).click();
    await expect(page.getByText('زبون جديد، أدخل اسمه وعنوانه')).toBeVisible();
    await page.getByLabel('الاسم').fill(customerName);
    await page.getByLabel('العنوان').fill('المزة، شارع التجربة، بناء 1');
    await page.getByLabel('نص الطلب').fill('- 2 كيلو بندورة\n- ربطة خبز');
    await expect(page.getByRole('radio', { name: /بدون كابتن الآن/ })).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('button', { name: 'حفظ الطلب' }).click();

    const saved = page.getByText(/حُفظ الطلب #\d+ بقائمة الانتظار/).first();
    await expect(saved).toBeVisible();
    orderNumber = (await saved.textContent())?.match(/#(\d+)/)?.[1] ?? '';
    expect(orderNumber).not.toBe('');
    await expect(page).toHaveURL(/\/$/);
  });

  await test.step('the order shows as new', async () => {
    await page.goto(`/orders?number=${orderNumber}`);
    await page.getByRole('link', { name: `#${orderNumber}`, exact: true }).click();
    await expect(page).toHaveURL(/\/orders\/\d+$/);
    await expect(page.getByText('جديد').first()).toBeVisible();
  });

  await test.step('assign the new captain', async () => {
    await page.getByRole('button', { name: 'إسناد لكابتن' }).click();
    const dialog = page.getByRole('dialog', { name: `إسناد الطلب #${orderNumber}` });
    await dialog.getByRole('radio', { name: new RegExp(captainName) }).click();
    await dialog.getByRole('button', { name: 'إسناد', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('مع الكابتن').first()).toBeVisible();
  });

  await test.step('download the invoice PDF', async () => {
    const download = page.waitForEvent('download', { timeout: 30_000 });
    await page.getByRole('button', { name: 'تنزيل PDF' }).click();
    expect((await download).suggestedFilename()).toBe(`فاتورة-${orderNumber}.pdf`);
  });

  await test.step('mark it delivered', async () => {
    await page.getByRole('button', { name: 'تم التوصيل' }).click();
    const confirm = page.getByRole('dialog', { name: `تم توصيل الطلب #${orderNumber}؟` });
    await confirm.getByRole('button', { name: 'تم التوصيل' }).click();
    await expect(page.getByText('تم التسليم').first()).toBeVisible();
  });

  await test.step('find the customer by phone, typed in +963 form', async () => {
    await page.goto('/customers');
    await page.getByPlaceholder('ابحث بالاسم أو الرقم').fill(customerIntl);
    await expect(page.getByText(customerName).first()).toBeVisible();
  });
});
