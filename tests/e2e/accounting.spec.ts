import { expect, test } from '@playwright/test';
import { createCaptain, createOrder, deliverOrder, dialog, expectToast, newMobile, openOrder, stamp } from './helpers';

/** Accounting: office share on a delivered order, the captain's balance, a payment and cancelling it. */
test.describe.configure({ mode: 'serial' });

test('admin settles a captain balance and cancels the payment', async ({ page }) => {
  const tag = stamp();
  const captain = `كابتن حساب ${tag}`;
  let number = '';

  await test.step('a delivered order for a new captain', async () => {
    await createCaptain(page, captain);
    number = await createOrder(page, {
      mobile: newMobile('0955'),
      customerName: `زبون حساب ${tag}`,
      fee: 5000,
      captainName: captain,
    });
    await openOrder(page, number);
    await deliverOrder(page, number);
  });

  await test.step('set the office share on the delivered order', async () => {
    await page.getByRole('button', { name: 'حصة المكتب' }).click();
    const form = dialog(page, `حصة المكتب، الطلب #${number}`);
    await form.getByLabel('حصة المكتب (ل.س جديدة)').fill('1000');
    await form.getByRole('button', { name: 'حفظ' }).click();
    await expectToast(page, 'حُفظت الحصة');
  });

  await test.step('the captain owes the office share', async () => {
    await page.goto('/accounting');
    await page.getByRole('link', { name: captain, exact: true }).click();
    await expect(page).toHaveURL(/\/accounting\/\d+$/);
    await expect(page.getByText('1,000').first()).toBeVisible();
    await expect(page.getByText('لا يوجد دفعات بعد')).toBeVisible();
  });

  await test.step('record a payment: balance back to zero', async () => {
    await page.getByRole('button', { name: 'تسجيل دفعة' }).click();
    const form = dialog(page, `دفعة من ${captain}`);
    await form.getByLabel('المبلغ').fill('1000');
    await form.getByLabel('ملاحظة').fill(`دفعة تجربة ${tag}`);
    await form.getByRole('button', { name: 'تسجيل الدفعة' }).click();
    await expectToast(page, 'سُجّلت الدفعة');
    await expect(page.getByText(`دفعة تجربة ${tag}`)).toBeVisible();
    await expect(page.getByRole('button', { name: 'تسجيل دفعة' })).toBeDisabled();
  });

  await test.step('cancel the last payment', async () => {
    await page.getByRole('button', { name: 'إلغاء آخر دفعة' }).click();
    const form = dialog(page, 'إلغاء آخر دفعة');
    await form.getByLabel('سبب الإلغاء').fill('تجربة إلغاء');
    await form.getByRole('button', { name: 'إلغاء الدفعة' }).click();
    await expectToast(page, 'أُلغيت الدفعة');
    await expect(page.getByText('ملغاة')).toBeVisible();
    await expect(page.getByRole('button', { name: 'تسجيل دفعة' })).toBeEnabled();
  });
});
