import { expect, test } from '@playwright/test';
import { createCaptain, createOrder, deliverOrder, dialog, expectToast, newMobile, openOrder, pickFirst, stamp } from './helpers';

/** Order detail actions: edit, assign, switch captain, take the captain back, cancel; reopen a delivered one. */
test.describe.configure({ mode: 'serial' });

test('admin edits, reassigns and cancels an order', async ({ page }) => {
  const tag = stamp();
  const first = `كابتن أول ${tag}`;
  const second = `كابتن ثاني ${tag}`;
  let number = '';

  await test.step('two captains and a queued order', async () => {
    await createCaptain(page, first);
    await createCaptain(page, second);
    number = await createOrder(page, { mobile: newMobile('0955'), customerName: `زبون طلبات ${tag}` });
    await openOrder(page, number);
    await expect(page.getByText('جديد').first()).toBeVisible();
  });

  await test.step('edit the order text and fee', async () => {
    await page.getByRole('button', { name: 'تعديل' }).click();
    const form = dialog(page, `تعديل الطلب #${number}`);
    await form.getByLabel('نص الطلب').fill(`- علبة دواء ${tag}`);
    await form.getByLabel('الأجرة (ل.س جديدة)').fill('3500');
    await form.getByRole('button', { name: 'حفظ' }).click();
    await expectToast(page, /حُفظ التعديل/);
    await expect(page.getByText(`- علبة دواء ${tag}`)).toBeVisible();
    await expect(page.getByText('3,500').first()).toBeVisible();
  });

  await test.step('assign the first captain', async () => {
    await page.getByRole('button', { name: 'إسناد لكابتن' }).click();
    const form = dialog(page, `إسناد الطلب #${number}`);
    await form.getByRole('radio', { name: new RegExp(first) }).click();
    await form.getByRole('button', { name: 'إسناد', exact: true }).click();
    await expectToast(page, 'أُسند الطلب');
    await expect(page.getByText('مع الكابتن').first()).toBeVisible();
  });

  await test.step('switch to the second captain', async () => {
    await page.getByRole('button', { name: 'تبديل الكابتن' }).click();
    const form = dialog(page, `تبديل كابتن الطلب #${number}`);
    await form.getByRole('radio', { name: new RegExp(second) }).click();
    await form.getByRole('button', { name: 'تبديل', exact: true }).click();
    await expectToast(page, 'بُدّل الكابتن');
    await expect(page.getByText(second).first()).toBeVisible();
  });

  await test.step('take the captain back: the order is new again', async () => {
    await page.getByRole('button', { name: 'سحب الكابتن' }).click();
    await dialog(page, 'سحب الكابتن؟').getByRole('button', { name: 'سحب' }).click();
    await expect(page.getByRole('button', { name: 'إسناد لكابتن' })).toBeVisible();
  });

  await test.step('cancel with a reason', async () => {
    await page.getByRole('button', { name: 'إلغاء الطلب' }).click();
    const form = dialog(page, `إلغاء الطلب #${number}`);
    await pickFirst(form, page, 'سبب الإلغاء');
    await form.getByRole('button', { name: 'إلغاء الطلب' }).click();
    await expectToast(page, 'أُلغي الطلب');
    await expect(page.getByText('ملغى').first()).toBeVisible();
  });

  await test.step('the orders list filters by number through the URL', async () => {
    await page.goto(`/orders?number=${number}`);
    await expect(page.getByRole('link', { name: `#${number}`, exact: true })).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(2);
  });
});

test('admin reopens a delivered order', async ({ page }) => {
  const tag = stamp();
  const captain = `كابتن فتح ${tag}`;
  await createCaptain(page, captain);
  const number = await createOrder(page, {
    mobile: newMobile('0955'),
    customerName: `زبون فتح ${tag}`,
    captainName: captain,
  });
  await openOrder(page, number);
  await deliverOrder(page, number);

  await page.getByRole('button', { name: 'إعادة فتح' }).click();
  await dialog(page, `إعادة فتح الطلب #${number}؟`).getByRole('button', { name: 'إعادة فتح' }).click();
  await expect(page.getByText('مع الكابتن').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'تم التوصيل' })).toBeVisible();
});
