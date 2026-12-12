import { expect, test } from '@playwright/test';
import { expectToast, loginAs } from './helpers';

test.describe('Admin', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'Admin');
  });

  test('dashboard shows the seeded totals and both charts', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    const totals = page.locator('dl').first();
    await expect(totals).toContainText('Students40');
    await expect(totals).toContainText('Teachers6');
    await expect(totals).toContainText('Courses8');
    await expect(page.getByLabel('Attendance rate chart')).toBeVisible();
    await expect(page.getByLabel('Enrollments by course chart')).toBeVisible();
  });

  test('students table searches, sorts and pages through the server', async ({ page }) => {
    await page.getByRole('link', { name: 'Students' }).click();
    await expect(page.getByText('Showing 1–10 of 40')).toBeVisible();

    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('Showing 11–20 of 40')).toBeVisible();

    await page.getByRole('button', { name: 'Roll no.' }).click(); // sort by roll number, back to page 1
    await expect(page.getByText('Showing 1–10 of 40')).toBeVisible();
    await expect(page.getByRole('row').nth(1)).toContainText('EMS-001');

    await page.getByLabel('Search').fill('aisha');
    await expect(page.getByText('Showing 1–1 of 1')).toBeVisible();
    await expect(page.getByRole('row', { name: /Aisha Khan/ })).toBeVisible();
  });

  test('create, view, edit and delete a student', async ({ page }) => {
    await page.getByRole('link', { name: 'Students' }).click();
    await page.getByRole('button', { name: 'Add student' }).click();

    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Add student' }).click();
    await expect(dialog.getByText('At least 2 characters')).toBeVisible(); // client-side validation

    await dialog.getByLabel('Full name').fill('Playwright Student');
    await dialog.getByLabel('Email').fill('pw.student@ems.dev');
    await dialog.getByLabel('Password').fill('Secret@123');
    await dialog.getByLabel('Roll number').fill('PW-001');
    await dialog.getByLabel('Year of study').fill('2');
    await dialog.getByRole('button', { name: 'Add student' }).click();
    await expectToast(page, 'Playwright Student added');

    await page.getByLabel('Search').fill('playwright');
    const row = page.getByRole('row', { name: /Playwright Student/ });
    await expect(row).toBeVisible();

    // Duplicate email is rejected by the API (409) and shown as a toast.
    await page.getByRole('button', { name: 'Add student' }).click();
    await dialog.getByLabel('Full name').fill('Someone Else');
    await dialog.getByLabel('Email').fill('pw.student@ems.dev');
    await dialog.getByLabel('Password').fill('Secret@123');
    await dialog.getByLabel('Roll number').fill('PW-002');
    await dialog.getByRole('button', { name: 'Add student' }).click();
    await expectToast(page, /already exists/);
    await page.keyboard.press('Escape');

    // View
    await row.click();
    await expect(page.getByRole('dialog').getByText('PW-001')).toBeVisible();
    await page.keyboard.press('Escape');

    // Edit
    await row.getByRole('button', { name: 'Actions for Playwright Student' }).click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    await dialog.getByLabel('Phone').fill('+1-555-0000');
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    await expectToast(page, 'Saved changes to Playwright Student');
    await expect(row).toContainText('+1-555-0000');

    // Delete
    await row.getByRole('button', { name: 'Actions for Playwright Student' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
    await expectToast(page, 'Playwright Student removed');
    await expect(page.getByText('No results for “playwright”')).toBeVisible();
  });

  test('create a teacher, then a course assigned to them, enroll and remove a student', async ({ page }) => {
    // Teacher
    await page.getByRole('link', { name: 'Teachers' }).click();
    await page.getByRole('button', { name: 'Add teacher' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Full name').fill('Pat Playwright');
    await dialog.getByLabel('Email').fill('pat.pw@ems.dev');
    await dialog.getByLabel('Password').fill('Secret@123');
    await dialog.getByLabel('Employee ID').fill('T-900');
    await dialog.getByLabel('Department').fill('Testing');
    await dialog.getByRole('button', { name: 'Add teacher' }).click();
    await expectToast(page, 'Pat Playwright added');

    // Course
    await page.getByRole('link', { name: 'Courses' }).click();
    await page.getByRole('button', { name: 'New course' }).click();
    await dialog.getByLabel('Code').fill('pw101');
    await dialog.getByLabel('Title').fill('End-to-End Testing');
    await dialog.getByLabel('Credits').fill('2');
    await dialog.getByLabel('Teacher').click();
    await page.getByRole('option', { name: /Pat Playwright/ }).click();
    await dialog.getByRole('button', { name: 'Create course' }).click();
    await expectToast(page, 'PW101 created');

    // Open it and enroll a student
    await page.getByLabel('Search').fill('PW101');
    await page.getByRole('row', { name: /PW101/ }).click();
    await expect(page.getByRole('heading', { name: 'End-to-End Testing' })).toBeVisible();
    await expect(page.getByText('Taught by Pat Playwright')).toBeVisible();
    await expect(page.getByText('Nobody is enrolled yet')).toBeVisible();

    await page.getByRole('button', { name: 'Enroll student' }).first().click();
    await page.getByLabel('Search students').fill('Ben');
    const result = page.getByRole('list', { name: 'Search results' }).getByRole('listitem').filter({ hasText: 'Ben Carter' });
    await result.getByRole('button', { name: 'Enroll' }).click();
    await expectToast(page, 'Ben Carter enrolled in PW101');
    await expect(result).toContainText('Enrolled');
    await page.keyboard.press('Escape');

    const rosterRow = page.getByRole('row', { name: /Ben Carter/ });
    await expect(rosterRow).toBeVisible();

    // Remove from the course
    await rosterRow.getByRole('button', { name: 'Remove Ben Carter' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Remove' }).click();
    await expectToast(page, 'Ben Carter removed from PW101');
    await expect(page.getByText('Nobody is enrolled yet')).toBeVisible();
  });
});
