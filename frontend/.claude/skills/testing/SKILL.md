---
name: testing
description: How to write and run tests here - Vitest unit/component tests (TestBed) and Playwright e2e - plus the checks to run before finishing a change. Use when writing tests, when a test fails, or before reporting work as done.
---

# Tests in MyApp

| Kind                    | Tool                                           | Where                        | Run                  |
| ----------------------- | ---------------------------------------------- | ---------------------------- | -------------------- |
| unit / component (app)  | Vitest via `@angular/build:unit-test`          | `apps/web/src/**/*.spec.ts`  | `npx nx test web`    |
| unit / component (libs) | Vitest via Analog plugin (`vite.config.mts`)   | `libs/**/src/**/*.spec.ts`   | `npx nx test <lib>`  |
| end-to-end              | Playwright (Chromium desktop + mobile Pixel 5) | `apps/web-e2e/src/*.spec.ts` | `npx nx e2e web-e2e` |

Vitest globals (`describe`, `it`, `expect`, `vi`) are available without imports. The app is zoneless.

## Component test pattern

```ts
import { TestBed } from '@angular/core/testing';

describe('ProfileCard', () => {
  it('shows the user name', async () => {
    const fixture = TestBed.createComponent(ProfileCard);
    fixture.componentRef.setInput('name', 'Ala'); // signal inputs
    await fixture.whenStable(); // zoneless: wait, do not rely on autoDetect
    expect(fixture.nativeElement.textContent).toContain('Ala');
  });
});
```

- Query the DOM the way a user sees it (text, role, label); avoid testing private fields.
- Services: `TestBed.inject(X)`. HTTP: `provideHttpClient()` + `provideHttpClientTesting()` and `HttpTestingController`.
- Mocks: `vi.fn()`, `vi.spyOn()`; provide fakes with `{ provide: X, useValue: fake }`.
- To test a component used through a template (directive, content projection), declare a small host component in the spec.
- If a lib test shows inputs stuck at their default values, the lib's `vite.config.mts` is missing the absolute `tsconfig` (see skill `nx-library`).

- Translations: `provideI18nTesting({ <scope>: <scopePl> })` from `@myapp/shared/util-i18n/testing`.
- TanStack Query: `provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }))` (a factory, not the client).
- NgRx stores: mock with `{ provide: AuthStore, useValue: fake }`; dispatch events with `TestBed.runInInjectionContext(() => injectDispatch(events))`, then `TestBed.tick()`. A store must exist before events are dispatched (the app creates `PreferencesStore` in an app initializer).
- No `as` casts in specs either (lint): `const el: HTMLElement = fixture.nativeElement`, `new UrlSegment(path, {})`, guards for nullable values.

## e2e pattern

```ts
import { test, expect } from '@playwright/test';

test('user can sign in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill('a@b.pl');
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  await expect(page).toHaveURL(/\/app/);
});
```

The dev server starts automatically (`webServer` in `playwright.config.mts`). First run on a new machine: `npx playwright install chromium`. One project only: `npx nx e2e web-e2e -- --project=chromium`.

## Before finishing a change

```bash
npm run check                                  # format + lint + test + build + typecheck + deps + knip
npx nx e2e web-e2e                             # when routes, pages or flows changed
```

All must pass. The pre-commit hook (Husky + lint-staged, `frontend/.husky/pre-commit`) runs ESLint --fix and Prettier on staged files; commit-msg runs Commitlint; pre-push runs `npm run deps` and `npm run knip`. Report failures with their output rather than skipping them.
