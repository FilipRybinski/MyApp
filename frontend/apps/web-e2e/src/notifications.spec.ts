import { expect, test } from '@playwright/test';

import {
  mockIdentity,
  PUBLIC_NOTIFICATION,
  USER_NOTIFICATION,
} from './support/identity-mock';

test('a guest sees public notifications and a hint to sign in', async ({
  page,
}) => {
  await mockIdentity(page);
  await page.goto('/login');
  const bell = page
    .getByRole('button', { name: /^Powiadomienia/ })
    .filter({ visible: true });
  await expect(bell).toHaveAccessibleName('Powiadomienia, nowe: 1');
  await bell.click();
  const panel = page.getByRole('dialog', { name: 'Powiadomienia' });
  await expect(panel).toContainText(PUBLIC_NOTIFICATION.title);
  await expect(panel.getByRole('link', { name: 'Zaloguj się' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
});

test(
  'a user reads a message; the gear opens the preferences',
  { tag: '@desktop' },
  async ({ page }) => {
    await mockIdentity(page, { signedIn: true });
    await page.goto('/app/dashboard');
    const bell = page
      .getByRole('button', { name: /^Powiadomienia/ })
      .filter({ visible: true });
    await expect(bell).toHaveAccessibleName('Powiadomienia, nowe: 2');
    await bell.click();
    const panel = page.getByRole('dialog', { name: 'Powiadomienia' });
    await panel.getByRole('tab', { name: 'Wiadomości' }).click();
    await panel.getByText(USER_NOTIFICATION.title).click();
    await expect(bell).toHaveAccessibleName('Powiadomienia, nowe: 1');

    await page
      .getByRole('button', { name: 'Ustawienia konta' })
      .filter({ visible: true })
      .click();
    await expect(panel).toBeHidden();
    await page.getByRole('menuitem', { name: /Preferencje/ }).click();
    await expect(page).toHaveURL(/\/app\/preferences$/);
    await expect(page).toHaveTitle('Preferencje | FR-TECH');
  },
);

test('preferences are saved; a failed save is rolled back', async ({
  page,
}) => {
  await mockIdentity(page, { signedIn: true, updatePreferencesStatus: 500 });
  await page.goto('/app/preferences');
  const email = page.getByRole('switch', { name: /Powiadomienia e-mail/ });
  await expect(email).toHaveAttribute('aria-checked', 'true');
  await email.click();
  await expect(page.getByRole('alert')).toContainText('Nie udało się zapisać');
  await expect(email).toHaveAttribute('aria-checked', 'true');
});

test('a saved change is confirmed', async ({ page }) => {
  await mockIdentity(page, { signedIn: true });
  await page.goto('/app/preferences');
  await page.getByRole('radio', { name: /Jasny/ }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(
    page.getByRole('status').filter({ hasText: 'Zapisano zmiany' }),
  ).toBeVisible();
});
