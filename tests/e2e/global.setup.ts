import { clerk, clerkSetup } from '@clerk/testing/playwright';
import { expect, test as setup } from '@playwright/test';

/** Signs both roles in once through Clerk's testing helpers (no password, no OTP) and saves the sessions. */
setup.describe.configure({ mode: 'serial' });

setup('clerk testing token', async () => {
  await clerkSetup();
});

for (const role of ['admin', 'staff'] as const) {
  setup(`sign in as ${role}`, async ({ page }) => {
    const emailAddress = process.env[role === 'admin' ? 'E2E_ADMIN_EMAIL' : 'E2E_STAFF_EMAIL'];
    if (!emailAddress) throw new Error(`Set E2E_${role.toUpperCase()}_EMAIL in .env (see .env.example).`);

    await page.goto('/sign-in');
    await clerk.signIn({ page, emailAddress });
    await page.goto('/');
    // GET /me answered: the sidebar is there.
    await expect(page.getByRole('link', { name: 'الطلبات' })).toBeVisible();
    await page.context().storageState({ path: `tests/e2e/.auth/${role}.json` });
  });
}
