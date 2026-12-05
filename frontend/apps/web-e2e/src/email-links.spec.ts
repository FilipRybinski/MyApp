import { expect, test } from '@playwright/test';

import {
  mockIdentity,
  TEST_PASSWORD,
  TEST_USER,
  UNCONFIRMED_EMAIL,
  VALID_TOKEN,
} from './support/identity-mock';

test.beforeEach(async ({ page }) => {
  await mockIdentity(page);
});

test('"forgot password" sends a link for the typed e-mail', async ({
  page,
}) => {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(TEST_USER.email);
  await page.getByRole('button', { name: 'Nie pamiętasz hasła?' }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
  await expect(page.getByLabel('E-mail')).toHaveValue(TEST_USER.email);
  await page.getByRole('button', { name: 'Wyślij link' }).click();
  await expect(page.getByRole('status')).toContainText('Sprawdź skrzynkę');
  await expect(page.getByText(/wyślij ponownie za 0:5\d/)).toBeVisible();
});

test('an unconfirmed account gets a new confirmation link', async ({
  page,
}) => {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(UNCONFIRMED_EMAIL);
  await page.getByLabel('Hasło', { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  await expect(page.getByRole('alert')).toContainText('Potwierdź adres e-mail');
  await page.getByRole('button', { name: 'Wyślij link ponownie' }).click();
  await expect(page.getByRole('status')).toContainText('Sprawdź skrzynkę');
});

test('the confirmation link confirms the address once', async ({ page }) => {
  await page.goto(`/confirm-email?token=${VALID_TOKEN}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Adres e-mail potwierdzony',
  );
  // A link styled as a zard button (role="button").
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test('a used confirmation link offers a new one', async ({ page }) => {
  await page.goto('/confirm-email?token=used');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Link potwierdzający wygasł',
  );
});

test('the reset link sets a new password', async ({ page }) => {
  await page.goto(`/reset-password?token=${VALID_TOKEN}`);
  await page.getByLabel('Nowe hasło', { exact: true }).fill(TEST_PASSWORD);
  await page.getByLabel('Powtórz nowe hasło').fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Zapisz nowe hasło' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Hasło zostało zmienione',
  );
});

test('unsubscribing needs a click first', async ({ page }) => {
  const calls: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/Identity/Unsubscribe'))
      calls.push(request.url());
  });
  await page.goto(`/unsubscribe?token=${VALID_TOKEN}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Wyłączyć powiadomienia e-mail?',
  );
  expect(calls).toHaveLength(0);
  await page
    .getByRole('button', { name: 'Wyłącz powiadomienia e-mail' })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Powiadomienia e-mail wyłączone',
  );
  await expect(page.getByText('a•••@example.pl')).toBeVisible();
});

test('a bad unsubscribe link says it is no longer valid', async ({ page }) => {
  await page.goto('/unsubscribe?token=old');
  await page
    .getByRole('button', { name: 'Wyłącz powiadomienia e-mail' })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Link jest nieaktualny',
  );
});

test('a server error shows a snackbar', async ({ page }) => {
  await page.route('**/Identity/SignIn', (route) =>
    route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }),
  );
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(TEST_USER.email);
  await page.getByLabel('Hasło', { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  const snackbar = page.getByRole('region', {
    name: 'Powiadomienia o akcjach',
  });
  await expect(snackbar.getByRole('alert')).toContainText('Coś poszło nie tak');
  await snackbar.getByRole('button', { name: 'Zamknij powiadomienie' }).click();
  await expect(snackbar.getByRole('alert')).toHaveCount(0);
});
