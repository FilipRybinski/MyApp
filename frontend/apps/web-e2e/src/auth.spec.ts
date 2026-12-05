import { expect, test } from '@playwright/test';

import {
  mockIdentity,
  TEST_PASSWORD,
  TEST_USER,
} from './support/identity-mock';

test('signs in and opens the dashboard', async ({ page }) => {
  await mockIdentity(page);
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(TEST_USER.email);
  await page.getByLabel('Hasło', { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  await expect(page).toHaveURL(/\/app\/dashboard$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pulpit');
});

test('shows an error for a wrong password', async ({ page }) => {
  await mockIdentity(page);
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(TEST_USER.email);
  await page.getByLabel('Hasło', { exact: true }).fill('zlehaslo');
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  await expect(page.getByRole('alert')).toHaveText(
    'Nieprawidłowy e-mail lub hasło.',
  );
  await expect(page).toHaveURL(/\/login$/);
});

test('a guest is sent to the login page and back after signing in', async ({
  page,
}) => {
  await mockIdentity(page);
  await page.goto('/app/files');
  await expect(page).toHaveURL(/\/login\?returnUrl=%2Fapp%2Ffiles$/);
  await page.getByLabel('E-mail').fill(TEST_USER.email);
  await page.getByLabel('Hasło', { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  await expect(page).toHaveURL(/\/app\/files$/);
});

test('tabs switch between login and registration', async ({ page }) => {
  await mockIdentity(page);
  await page.goto('/login');
  await page.getByRole('tab', { name: 'Rejestracja' }).click();
  await expect(page).toHaveURL(/\/register$/);
  await expect(page).toHaveTitle('Rejestracja | FR-TECH');
  await expect(
    page.getByRole('heading', { name: 'Załóż darmowe konto' }),
  ).toBeVisible();
});

test('registration shows backend errors under the fields', async ({ page }) => {
  await mockIdentity(page, {
    signUp: {
      status: 400,
      body: {
        code: 'VALIDATION_FAILED',
        reason: 'Popraw zaznaczone pola.',
        errors: {
          email: [{ code: 'EMAIL_TAKEN', message: 'Ten e-mail jest zajęty.' }],
        },
      },
    },
  });
  await page.goto('/register');
  await page.getByLabel('Imię').fill('Ala');
  await page.getByLabel('Nazwisko').fill('Kowalska');
  await page.getByLabel('E-mail').fill(TEST_USER.email);
  await page.getByLabel('Hasło', { exact: true }).fill(TEST_PASSWORD);
  await page.getByLabel('Powtórz hasło').fill(TEST_PASSWORD);
  await page.getByText('Akceptuję').click();
  await page.getByRole('button', { name: 'Załóż konto' }).click();
  await expect(page.locator('#register-email-error')).toHaveText(
    'Ten e-mail jest już zajęty.',
  );
});

test('successful registration asks to check the inbox', async ({ page }) => {
  await mockIdentity(page);
  await page.goto('/register');
  await page.getByLabel('Imię').fill('Ala');
  await page.getByLabel('Nazwisko').fill('Kowalska');
  await page.getByLabel('E-mail').fill(TEST_USER.email);
  await page.getByLabel('Hasło', { exact: true }).fill(TEST_PASSWORD);
  await page.getByLabel('Powtórz hasło').fill(TEST_PASSWORD);
  await page.getByText('Akceptuję').click();
  await page.getByRole('button', { name: 'Załóż konto' }).click();
  await expect(page.getByRole('status')).toContainText(
    `Wysłaliśmy link na ${TEST_USER.email}.`,
  );
  await page.getByRole('button', { name: 'Wróć do logowania' }).click();
  await expect(page).toHaveURL(/\/login$/);
});
