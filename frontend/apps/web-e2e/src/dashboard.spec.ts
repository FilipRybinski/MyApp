import { expect, type Page, test } from '@playwright/test';

import { mockIdentity } from './support/identity-mock';

test.beforeEach(async ({ page }) => {
  await mockIdentity(page, { signedIn: true });
});

/** Signs out from the visible user panel; returns to the landing page. */
async function signOut(page: Page) {
  await page.getByRole('button', { name: 'Wyloguj się' }).click();
  await page.waitForURL(/\/$/);
}

test(
  'switches modules from the sidebar',
  { tag: '@desktop' },
  async ({ page }) => {
    await page.goto('/app');
    await expect(page).toHaveURL(/\/app\/dashboard$/);
    await page.getByRole('link', { name: 'Kalendarz' }).click();
    await expect(page).toHaveURL(/\/app\/calendar$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Kalendarz',
    );
    await expect(page).toHaveTitle('Kalendarz | FR-TECH');
    await expect(page.getByRole('link', { name: 'Kalendarz' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
);

test('signs out from the sidebar', { tag: '@desktop' }, async ({ page }) => {
  await page.goto('/app/dashboard');
  await expect(
    page.getByText('Ala Kowalska').filter({ visible: true }),
  ).toBeVisible();
  await signOut(page);
  await page.goto('/app/dashboard');
  await expect(page).toHaveURL(/\/login/);
});

test(
  'mobile menu opens as a sheet and closes after navigation',
  { tag: '@mobile' },
  async ({ page }) => {
    await page.goto('/app/dashboard');
    await page.getByRole('button', { name: 'Otwórz menu' }).click();
    const files = page.getByRole('link', { name: 'Pliki' });
    await expect(files).toBeVisible();
    await files.click();
    await expect(page).toHaveURL(/\/app\/files$/);
    await expect(files).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pliki');
  },
);

test('signs out from the mobile menu', { tag: '@mobile' }, async ({ page }) => {
  await page.goto('/app/dashboard');
  await page.getByRole('button', { name: 'Otwórz menu' }).click();
  await expect(
    page.getByText('Ala Kowalska').filter({ visible: true }),
  ).toBeVisible();
  await signOut(page);
  await page.goto('/app/dashboard');
  await expect(page).toHaveURL(/\/login/);
});

test('a signed-in user starts on the dashboard, not the landing page', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/app\/dashboard$/);
});

test(
  'public pages show "Pulpit" instead of the guest options',
  { tag: '@desktop' },
  async ({ page }) => {
    await page.goto('/cv');
    const nav = page.getByRole('navigation', { name: 'Główna nawigacja' });
    await expect(nav.getByRole('link', { name: 'Zaloguj się' })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'Załóż konto' })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'Moduły' })).toHaveCount(0);
    await nav.getByRole('link', { name: 'Pulpit' }).click();
    await expect(page).toHaveURL(/\/app\/dashboard$/);
  },
);

test(
  'after signing out the landing page shows again',
  { tag: '@desktop' },
  async ({ page }) => {
    await page.goto('/app/dashboard');
    await signOut(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'kosztować',
    );
    await expect(
      page.getByRole('link', { name: 'Zaloguj się' }).first(),
    ).toBeVisible();
  },
);

test('with the panel flag off a signed-in user stays on the landing page', async ({
  page,
}) => {
  await mockIdentity(page, {
    signedIn: true,
    featureFlags: { dashboard: false },
  });
  await page.goto('/app/dashboard');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'kosztować',
  );
  await expect(page.getByRole('link', { name: 'Zaloguj się' })).toHaveCount(0);
});
