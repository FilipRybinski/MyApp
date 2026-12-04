import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthStore } from '@myapp/auth/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';
import { signal } from '@angular/core';

import dashboardPl from '../i18n/pl.json';
import { dashboardRoutes } from './dashboard.routes';

describe('dashboardRoutes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'app', children: dashboardRoutes }]),
        provideI18nTesting({ dashboard: dashboardPl }),
        {
          provide: AuthStore,
          useValue: { user: signal(null), logout: vi.fn() },
        },
      ],
    });
  });

  it.each([
    ['/app', '/app/dashboard'],
    ['/app/settings', '/app/settings'],
    ['/app/unknown', '/app/dashboard'],
  ])('navigating to %s ends on %s', async (from, to) => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl(from);
    expect(router.url).toBe(to);
  });
});
