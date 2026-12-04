import type { Page, Route } from '@playwright/test';
import * as z from 'zod/mini';

/** Body of POST /Identity/SignIn, validated like a real backend would. */
const signInBodySchema = z.object({ email: z.string(), password: z.string() });

/** IdentityDto as returned by the backend. */
export interface IdentityDto {
  id: string;
  email: string;
  username: string;
  name: string;
  surname: string;
}

export const TEST_USER: IdentityDto = {
  id: '7d1f6c1e-0000-4000-8000-000000000001',
  email: 'ala@example.pl',
  username: 'alak',
  name: 'Ala',
  surname: 'Kowalska',
};

export const TEST_PASSWORD = 'haslo1234';

interface MockOptions {
  /** Signed in already when the app starts. */
  signedIn?: boolean;
  /** Response of POST /Identity/SignUp (default: success). */
  signUp?: { status: number; body: unknown };
}

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });

/** Fakes the Identity API (through the Gateway) for one page. */
export async function mockIdentity(page: Page, options: MockOptions = {}) {
  let signedIn = options.signedIn ?? false;

  await page.route('**/Identity/IsAuthorized', (route) =>
    json(route, 200, signedIn ? TEST_USER : null),
  );
  await page.route('**/Identity/SignIn', (route) => {
    const body = signInBodySchema.parse(route.request().postDataJSON());
    if (body.email === TEST_USER.email && body.password === TEST_PASSWORD) {
      signedIn = true;
      return json(route, 200, TEST_USER);
    }
    return json(route, 400, {
      code: 'InvalidCredentials',
      reason: 'Invalid Credentials',
    });
  });
  await page.route('**/Identity/SignUp', (route) => {
    const response = options.signUp ?? { status: 200, body: TEST_USER };
    return json(route, response.status, response.body);
  });
  await page.route('**/Identity/Logout', (route) => {
    signedIn = false;
    return json(route, 200, true);
  });
}
