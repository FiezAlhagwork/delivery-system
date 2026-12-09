import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Shared steps for the E2E specs. Every spec makes its own data with fresh names and numbers,
 * so specs never depend on each other or on what is already in the dev database.
 */

const digits = (length: number) =>
  Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');

/** A short unique tag for names in one spec run. */
export const stamp = () => `${Date.now().toString().slice(-5)}${digits(2)}`;

/** A fresh mobile in the stored form (09XXXXXXXX). */
export const newMobile = (prefix: '093' | '0955' | '0966' = '093') => `${prefix}${digits(10 - prefix.length)}`;

/** The same number as a caller would type it from abroad: +963 9XX XXX XXX. */
export const intlMobile = (local: string) => `+963 ${local.slice(1, 4)} ${local.slice(4)}`;

/** Toasts are dialogs too, so dialogs are always found by their title. */
export const dialog = (page: Page, title: string | RegExp) => page.getByRole('dialog', { name: title });

/** Opens a row's "..." menu (labelled «إجراءات <name>») and picks an item. */
export async function rowAction(page: Page, rowName: string, item: string) {
  await page.getByRole('button', { name: `إجراءات ${rowName}` }).click();
  await page.getByRole('menuitem', { name: item }).click();
}

export async function expectToast(page: Page, text: string | RegExp) {
  await expect(page.getByText(text).first()).toBeVisible();
}

export async function createCaptain(page: Page, name: string, mobile = newMobile('093')) {
  await page.goto('/captains');
  await page.getByRole('button', { name: 'إضافة كابتن' }).click();
  const form = dialog(page, 'إضافة كابتن');
  await form.getByLabel('الاسم').fill(name);
  await form.getByLabel('رقم الموبايل').fill(mobile);
  await form.getByRole('button', { name: 'إضافة' }).click();
  await expect(form).toBeHidden();
  await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
  return mobile;
}

type NewOrder = {
  /** Customer mobile, in any accepted form. A new customer is created with `customerName`. */
  mobile: string;
  customerName: string;
  address?: string;
  body?: string;
  fee?: number;
  /** Assign straight away; without it the order goes to the queue. */
  captainName?: string;
};

/** Takes a call from a new customer on /orders/new and returns the order number. */
export async function createOrder(page: Page, order: NewOrder) {
  await page.goto('/orders/new');
  await page.getByLabel('رقم الموبايل').fill(order.mobile);
  await page.getByRole('button', { name: 'بحث' }).click();
  await expect(page.getByText('زبون جديد، أدخل اسمه وعنوانه')).toBeVisible();
  await page.getByLabel('الاسم').fill(order.customerName);
  await page.getByLabel('العنوان').fill(order.address ?? 'المزة، شارع التجربة، بناء 1');
  await page.getByLabel('نص الطلب').fill(order.body ?? '- 2 كيلو بندورة\n- ربطة خبز');
  if (order.fee !== undefined) await page.getByLabel('الأجرة (ل.س جديدة)').fill(String(order.fee));
  if (order.captainName) {
    await page.getByRole('radio', { name: new RegExp(order.captainName) }).click();
  }
  await page.getByRole('button', { name: 'حفظ الطلب' }).click();

  const saved = page.getByText(/حُفظ الطلب #\d+/).first();
  await expect(saved).toBeVisible();
  const number = (await saved.textContent())?.match(/#(\d+)/)?.[1] ?? '';
  expect(number).not.toBe('');
  return number;
}

/** Opens an order's detail page from the list, filtered by its number. */
export async function openOrder(page: Page, number: string) {
  await page.goto(`/orders?number=${number}`);
  await page.getByRole('link', { name: `#${number}`, exact: true }).click();
  await expect(page).toHaveURL(/\/orders\/\d+$/);
}

/**
 * Marks the open order delivered from its detail page. The app then goes back to the dashboard,
 * so the order is opened again to check its new status.
 */
export async function deliverOrder(page: Page, number: string) {
  await page.getByRole('button', { name: 'تم التوصيل' }).click();
  await dialog(page, `تم توصيل الطلب #${number}؟`).getByRole('button', { name: 'تم التوصيل' }).click();
  await expectToast(page, `أُغلق الطلب #${number}`);
  await expect(page).toHaveURL(/\/$/);
  await openOrder(page, number);
  await expect(page.getByText('تم التسليم').first()).toBeVisible();
}

/** Picks the first option of a Base UI select, found by its field label. */
export async function pickFirst(scope: Page | Locator, page: Page, label: string | RegExp) {
  await scope.getByRole('combobox', { name: label }).click();
  await page.getByRole('option').first().click();
}
