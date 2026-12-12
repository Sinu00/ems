import { expect, type Page } from '@playwright/test';

export type DemoRole = 'Admin' | 'Teacher' | 'Student';

const HOME: Record<DemoRole, RegExp> = {
  Admin: /\/admin$/,
  Teacher: /\/teacher$/,
  Student: /\/student$/,
};

// Logs in with one of the seeded demo accounts using the buttons on the login page.
export async function loginAs(page: Page, role: DemoRole) {
  await page.goto('/login');
  await page.getByRole('button', { name: role, exact: true }).click();
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(HOME[role]);
}

// Waits for a toast with the given text.
export async function expectToast(page: Page, text: string | RegExp) {
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: text }).first()).toBeVisible();
}
