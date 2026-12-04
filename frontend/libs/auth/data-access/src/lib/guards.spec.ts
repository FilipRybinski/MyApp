import { TestBed } from '@angular/core/testing';
import {
  convertToParamMap,
  type PartialMatchRouteSnapshot,
  PRIMARY_OUTLET,
  type Route,
  Router,
  UrlSegment,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { signal } from '@angular/core';

import { AuthStore } from './auth-store';
import { authGuard, guestGuard, safeReturnUrl } from './guards';

function setup(authenticated: boolean) {
  const status = signal<'unknown' | 'authenticated' | 'anonymous'>('unknown');
  const fakeStore = {
    status,
    isAuthenticated: () => status() === 'authenticated',
    restoreSession: vi.fn(async () => {
      status.set(authenticated ? 'authenticated' : 'anonymous');
    }),
  };
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: AuthStore, useValue: fakeStore }],
  });
  return fakeStore;
}

const route: Route = {};
const snapshot: PartialMatchRouteSnapshot = {
  routeConfig: route,
  url: [],
  params: {},
  queryParams: {},
  fragment: null,
  data: {},
  outlet: PRIMARY_OUTLET,
  title: undefined,
  paramMap: convertToParamMap({}),
  queryParamMap: convertToParamMap({}),
};

const segments = (...paths: string[]) =>
  paths.map((path) => new UrlSegment(path, {}));

const run = (guard: typeof authGuard, segs: UrlSegment[]) =>
  TestBed.runInInjectionContext(() => guard(route, segs, snapshot));

/** The redirect of a guard result, as a string. */
async function redirectOf(result: ReturnType<typeof run>): Promise<string> {
  const value = await result;
  if (!(value instanceof UrlTree)) {
    throw new Error('expected a redirect');
  }
  return TestBed.inject(Router).serializeUrl(value);
}

describe('authGuard', () => {
  it('lets a signed-in user in', async () => {
    const store = setup(true);
    expect(await run(authGuard, segments('app', 'dashboard'))).toBe(true);
    expect(store.restoreSession).toHaveBeenCalledOnce();
  });

  it('sends a guest to the login page with a returnUrl', async () => {
    setup(false);
    expect(await redirectOf(run(authGuard, segments('app', 'files')))).toBe(
      '/login?returnUrl=%2Fapp%2Ffiles',
    );
  });
});

describe('guestGuard', () => {
  it('lets a guest in', async () => {
    setup(false);
    expect(await run(guestGuard, segments('login'))).toBe(true);
  });

  it('sends a signed-in user to the app', async () => {
    setup(true);
    expect(await redirectOf(run(guestGuard, segments('login')))).toBe(
      '/app/dashboard',
    );
  });
});

describe('safeReturnUrl', () => {
  it('accepts paths inside the app only', () => {
    expect(safeReturnUrl('/app/files')).toBe('/app/files');
    expect(safeReturnUrl('//evil.example')).toBe('/app/dashboard');
    expect(safeReturnUrl('https://evil.example')).toBe('/app/dashboard');
    expect(safeReturnUrl(null)).toBe('/app/dashboard');
  });
});
