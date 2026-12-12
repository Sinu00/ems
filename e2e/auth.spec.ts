import { expect, test } from '@playwright/test';
import { expectToast, loginAs } from './helpers';

test.describe('Authentication', () => {
  test('a protected page sends you to the login page', async ({ page }) => {
    await page.goto('/admin/students');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  });

  test('a wrong password shows an error', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('admin@ems.dev');
    await page.getByLabel('Password').fill('not-the-password');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expectToast(page, 'Invalid email or password');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('form validation runs before submitting', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByText('Enter a valid email')).toBeVisible();
    await expect(page.getByText('Enter your password')).toBeVisible();
  });

  test('the session survives a reload (refresh cookie) and logout ends it', async ({ page }) => {
    await loginAs(page, 'Student');

    // The access token lives in memory, so a reload only works if /auth/refresh succeeds.
    await page.reload();
    await expect(page.getByRole('heading', { name: /Hello, Aisha/ })).toBeVisible();

    await page.getByRole('button', { name: 'User menu' }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.goto('/student');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('each role only reaches its own pages', async ({ page }) => {
    await loginAs(page, 'Student');
    await page.goto('/admin/students');
    await expect(page).toHaveURL(/\/student$/);

    // The sidebar only offers the student's own pages.
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link')).toHaveText(['Overview', 'Attendance', 'Grades']);
  });

  test('dark mode can be toggled and is remembered', async ({ page }) => {
    await loginAs(page, 'Admin');
    const html = page.locator('html');
    const startsDark = await html.evaluate((el) => el.classList.contains('dark'));

    await page.getByRole('button', { name: /Switch to (dark|light) mode/ }).click();
    await expect(html).toHaveClass(startsDark ? /^(?!.*dark)/ : /dark/);

    await page.reload();
    await expect(html).toHaveClass(startsDark ? /^(?!.*dark)/ : /dark/);
  });
});
