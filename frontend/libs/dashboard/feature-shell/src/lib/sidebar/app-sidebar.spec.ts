import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthStore, type Identity } from '@myapp/auth/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import dashboardPl from '../../i18n/pl.json';
import { AppSidebar } from './app-sidebar';

const user: Identity = {
  id: '1',
  email: 'ala@example.pl',
  username: 'alak',
  name: 'Ala',
  surname: 'Kowalska',
};

/** The element of the routed component. */
function routeElement(harness: RouterTestingHarness): HTMLElement {
  const element = harness.routeNativeElement;
  if (!element) {
    throw new Error('no routed component');
  }
  return element;
}

describe('AppSidebar', () => {
  const store = {
    user: signal<Identity | null>(user),
    logout: vi.fn(async () => store.user.set(null)),
  };

  beforeEach(() => {
    store.user.set(user);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'app/:module', component: AppSidebar },
          { path: '', children: [] },
        ]),
        provideI18nTesting({ dashboard: dashboardPl }),
        { provide: AuthStore, useValue: store },
      ],
    });
  });

  it('lists six modules and marks the active one', async () => {
    const harness = await RouterTestingHarness.create('/app/files');
    const el = routeElement(harness);
    const links = el.querySelectorAll('nav a');
    expect(links).toHaveLength(6);
    const active = el.querySelector('nav a[aria-current="page"]');
    expect(active?.textContent?.trim()).toBe('Pliki');
    expect(active?.getAttribute('href')).toBe('/app/files');
  });

  it('shows the signed-in user and signs out', async () => {
    const harness = await RouterTestingHarness.create('/app/dashboard');
    const el = routeElement(harness);
    expect(el.textContent).toContain('Ala Kowalska');
    expect(el.textContent).toContain('ala@example.pl');

    el.querySelector<HTMLButtonElement>(
      'button[aria-label="Wyloguj się"]',
    )?.click();
    await harness.fixture.whenStable();
    expect(store.logout).toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
