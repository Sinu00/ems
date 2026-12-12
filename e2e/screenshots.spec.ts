// Captures every screen into docs/screenshots/ (1440 px wide, plus one phone-width shot).
//   npm run screenshots
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { loginAs } from './helpers';

const OUT = path.join(__dirname, '..', 'docs', 'screenshots');

async function shot(page: Page, name: string, fullPage = true) {
  await page.waitForLoadState('networkidle');
  await page.mouse.move(0, 0); // no stray hover states or chart tooltips
  // Wait for toasts (e.g. "Welcome back") to finish, so they don't cover the page.
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 10_000 });
  await page.waitForTimeout(400); // let dialogs and charts finish animating
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
}

test.describe.configure({ mode: 'serial' });

test('login', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  await shot(page, '01-login');
});

test('admin screens', async ({ page }) => {
  await loginAs(page, 'Admin');
  await expect(page.getByLabel('Attendance rate chart')).toBeVisible();
  await page.waitForTimeout(1200); // chart draw-in animation
  await shot(page, '02-admin-dashboard');

  await page.getByRole('link', { name: 'Students' }).click();
  await expect(page.getByText('Showing 1–10 of 40')).toBeVisible();
  await shot(page, '03-admin-students');

  await page.getByRole('row', { name: /Aisha Khan/ }).click();
  await expect(page.getByRole('dialog').getByText('EMS-001')).toBeVisible();
  await shot(page, '04-admin-student-details', false);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Add student' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Add student' }).click(); // show validation
  await shot(page, '05-admin-student-form', false);
  await page.keyboard.press('Escape');

  await page.getByRole('link', { name: 'Teachers' }).click();
  await expect(page.getByText('Showing 1–6 of 6')).toBeVisible();
  await shot(page, '06-admin-teachers');

  await page.getByRole('link', { name: 'Courses' }).click();
  await expect(page.getByText('Showing 1–8 of 8')).toBeVisible();
  await shot(page, '07-admin-courses');

  await page.getByRole('row', { name: /CS101/ }).click();
  await expect(page.getByRole('heading', { name: 'Introduction to Programming' })).toBeVisible();
  await expect(page.getByRole('row', { name: /Aisha Khan/ })).toBeVisible();
  await shot(page, '08-admin-course-detail');

  await page.getByRole('button', { name: 'Enroll student' }).first().click();
  await page.getByLabel('Search students').fill('a');
  await expect(page.getByRole('list', { name: 'Search results' }).getByRole('listitem')).toHaveCount(8);
  await shot(page, '09-admin-enroll-dialog', false);
});

test('teacher screens', async ({ page }) => {
  await loginAs(page, 'Teacher');
  await expect(page.locator('article')).toHaveCount(2);
  await shot(page, '10-teacher-courses');

  await page.locator('article').first().getByRole('link', { name: 'Take attendance' }).click();
  await expect(page.getByRole('radiogroup').first()).toBeVisible();
  // Show a sheet mid-edit: everyone present, two exceptions.
  await page.getByRole('button', { name: 'Mark everyone present' }).click();
  await page.getByRole('radiogroup').nth(2).getByRole('radio', { name: 'Late' }).click();
  await page.getByRole('radiogroup').nth(5).getByRole('radio', { name: 'Absent' }).click();
  await shot(page, '11-teacher-attendance');

  await page.goto(page.url().replace('/attendance', '/grades'));
  await expect(page.getByRole('columnheader', { name: 'Midterm' })).toBeVisible();
  await shot(page, '12-teacher-gradebook');
});

test('student screens', async ({ page }) => {
  await loginAs(page, 'Student');
  await expect(page.getByRole('row', { name: /CS101/ })).toBeVisible();
  await shot(page, '13-student-overview');

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Attendance' }).click();
  await expect(page.getByRole('heading', { name: 'History' })).toBeVisible();
  await shot(page, '14-student-attendance');

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Grades' }).click();
  await expect(page.getByText('Course average').first()).toBeVisible();
  await shot(page, '15-student-grades');
});

test('dark mode', async ({ page }) => {
  await loginAs(page, 'Admin');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await page.waitForTimeout(1200);
  await shot(page, '16-admin-dashboard-dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
});

test('phone width (390 px)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginAs(page, 'Student');
  await expect(page.getByRole('row', { name: /CS101/ })).toBeVisible();
  await shot(page, '17-student-overview-390');
});
