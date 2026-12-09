import { expect, test } from '@playwright/test';
import { createOrder, newMobile, stamp } from './helpers';

/** The header's quick search: by order number and by mobile. */
test('quick search finds an order by number and a customer by mobile', async ({ page }) => {
  const tag = stamp();
  const customer = `زبون بحث ${tag}`;
  const mobile = newMobile('0955');
  const number = await createOrder(page, { mobile, customerName: customer });
  const search = page.getByRole('combobox', { name: 'بحث سريع برقم الطلب أو الموبايل' })
    .or(page.getByLabel('بحث سريع برقم الطلب أو الموبايل'));

  await search.fill(number);
  await page.getByRole('link', { name: new RegExp(`#${number}`) }).first().click();
  await expect(page).toHaveURL(/\/orders\/\d+$/);
  await expect(page.getByText(customer).first()).toBeVisible();

  await search.fill(mobile);
  await page.getByRole('link', { name: new RegExp(customer) }).first().click();
  await expect(page).toHaveURL(/\/customers\/\d+$/);
  await expect(page.getByRole('heading', { name: customer })).toBeVisible();
});
