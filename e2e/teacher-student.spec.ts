import { expect, test, type Page } from '@playwright/test';
import { expectToast, loginAs } from './helpers';

// One course on the teacher's "My courses" page, found by its title.
function courseCard(page: Page, title: string) {
  return page.locator('article').filter({ has: page.getByRole('heading', { name: title }) });
}

test.describe('Teacher', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'Teacher');
  });

  test('sees only their own courses, with a roster', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'My courses' })).toBeVisible();
    const courses = page.locator('article');
    await expect(courses).toHaveCount(2);
    await expect(courses.nth(0)).toContainText('CS101');
    await expect(courses.nth(1)).toContainText('CS201');

    await courses.nth(0).getByRole('button', { name: 'Roster' }).click();
    await expect(page.getByRole('dialog')).toContainText('Aisha Khan');
  });

  test('marks attendance for a date, and saving again updates it', async ({ page }) => {
    await courseCard(page, 'Introduction to Programming').getByRole('link', { name: 'Take attendance' }).click();
    await expect(page.getByRole('heading', { name: /Attendance · Introduction to Programming/ })).toBeVisible();

    // A date with no seeded attendance.
    await page.getByLabel('Date').fill('2026-01-15');
    await expect(page.getByText('Nothing saved for this date yet')).toBeVisible();

    await page.getByRole('button', { name: 'Mark everyone present' }).click();
    await page.getByRole('radiogroup', { name: 'Status for Aisha Khan' }).getByRole('radio', { name: 'Absent' }).click();
    await page.getByRole('button', { name: 'Save attendance' }).click();
    await expectToast(page, /Attendance saved for 15 Jan 2026/);

    // Reload: the saved statuses come back from the API.
    await page.reload();
    await page.getByLabel('Date').fill('2026-01-15');
    const aisha = page.getByRole('radiogroup', { name: 'Status for Aisha Khan' });
    await expect(aisha.getByRole('radio', { name: 'Absent' })).toHaveAttribute('aria-checked', 'true');

    // Change her to Late and save again (an update, not a duplicate).
    await aisha.getByRole('radio', { name: 'Late' }).click();
    await page.getByRole('button', { name: 'Save attendance' }).click();
    await expectToast(page, /Attendance saved for 15 Jan 2026/);
    await expect(page.getByText(/1 late/)).toBeVisible();
  });

  test('adds a new assessment in the gradebook and edits a score', async ({ page }) => {
    await courseCard(page, 'Introduction to Programming').getByRole('link', { name: 'Gradebook' }).click();
    await expect(page.getByRole('heading', { name: /Gradebook · Introduction to Programming/ })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Midterm' })).toBeVisible();

    await page.getByLabel('Assessment').click();
    await page.getByRole('option', { name: 'New assessment…' }).click();
    await page.getByLabel('Name').fill('Quiz 2');
    await page.getByLabel('Out of').fill('10');

    await page.getByLabel('Score for Aisha Khan').fill('12');
    await expect(page.getByText('Scores must be between 0 and 10')).toBeVisible();
    await page.getByLabel('Score for Aisha Khan').fill('8.5');
    await page.getByRole('button', { name: 'Save scores' }).click();
    await expectToast(page, 'Quiz 2 saved for 1 students');

    await expect(page.getByRole('columnheader', { name: 'Quiz 2' })).toBeVisible();
    await expect(page.getByLabel('Score for Aisha Khan')).toHaveValue('8.5');
  });
});

test.describe('Student', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'Student');
  });

  test('overview lists enrolled courses with attendance and averages', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Hello, Aisha' })).toBeVisible();
    await expect(page.getByRole('row', { name: /CS101.*Introduction to Programming/ })).toContainText('Sarah Mitchell');
  });

  test('attendance page shows rates and a filterable history', async ({ page }) => {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Attendance' }).click();
    await expect(page.getByRole('heading', { name: 'Attendance' })).toBeVisible();
    await expect(page.getByRole('row', { name: /CS101/ }).first()).toBeVisible();

    await page.getByLabel('Filter by course').click();
    await page.getByRole('option', { name: /CS101/ }).click();
    const historyRows = page.locator('section').getByRole('row');
    await expect(historyRows.nth(1)).toContainText('CS101');
  });

  test('grades page shows each assessment and the course average', async ({ page }) => {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Grades' }).click();
    await expect(page.getByRole('heading', { name: 'Grades' })).toBeVisible();
    await expect(page.getByText(/Overall average \d+\.\d%/)).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Midterm' }).first()).toBeVisible();
    await expect(page.getByText('Course average').first()).toBeVisible();
  });
});
