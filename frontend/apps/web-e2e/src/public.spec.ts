import { expect, type Page, test } from '@playwright/test';

import { mockIdentity } from './support/identity-mock';

test.beforeEach(async ({ page }) => {
  await mockIdentity(page);
});

test('landing page shows the hero in dark mode by default', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page).toHaveTitle('FR-TECH: darmowe narzędzia dla każdego');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'kosztować',
  );
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('theme toggle switches to light mode and remembers it', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Przełącz tryb jasny / ciemny' })
    .click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
});

test(
  'language toggle switches the page to English',
  { tag: '@desktop' },
  async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('button', { name: 'Język: polski. Zmień na angielski' })
      .click();
    await expectEnglish(page);
  },
);

test(
  'the mobile menu has the language row',
  { tag: '@mobile' },
  async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page
      .getByRole('button', { name: 'Język: polski. Zmień na angielski' })
      .filter({ visible: true })
      .click();
    await expectEnglish(page);
  },
);

async function expectEnglish(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'cost a thing',
  );
  await expect(page).toHaveTitle('FR-TECH: free tools for everyone');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
}

test(
  'navigates from the landing page to the CV page',
  { tag: '@desktop' },
  async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Główna nawigacja' })
      .getByRole('link', { name: 'CV i współpraca' })
      .click();
    await expect(page).toHaveURL(/\/cv$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  },
);

test(
  'navigates to the CV page from the mobile menu',
  { tag: '@mobile' },
  async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page
      .locator('[id^="public-menu-"]')
      .getByRole('link', { name: 'CV i współpraca' })
      .click();
    await expect(page).toHaveURL(/\/cv$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  },
);

test('unknown paths go to the landing page', async ({ page }) => {
  await page.goto('/nie-ma-takiej-strony');
  await expect(page).toHaveURL(/\/$/);
});

test.describe('section links (GSAP)', () => {
  test(
    'a nav link scrolls smoothly to the section and reveals it',
    { tag: '@desktop' },
    async ({ page }) => {
      await page.goto('/');
      const section = page.locator('#how-it-works');
      // Below the fold: hidden until it scrolls into view.
      await expect(section.getByRole('listitem').first()).toBeHidden();

      await page
        .getByRole('navigation', { name: 'Główna nawigacja' })
        .getByRole('link', { name: 'Jak to działa' })
        .click();
      await expect(page).toHaveURL(/\/#how-it-works$/);
      await expect(section).toBeInViewport();
      await expect(section.getByRole('listitem').first()).toBeVisible();
    },
  );

  test('the CV contact link scrolls to the form', async ({ page }) => {
    await page.goto('/cv');
    await page
      .locator('a[href="/cv#contact"]')
      .filter({ visible: true })
      .first()
      .click();
    await expect(page.locator('#contact')).toBeInViewport();
    await expect(page.locator('#contact')).toBeVisible();
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('all sections are visible without scrolling', async ({ page }) => {
      await page.goto('/cv');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('#contact')).toBeVisible();
    });
  });
});
