import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { CommonKey } from '@myapp/shared/util-i18n';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';
import type { NavLink } from '@myapp/shared/util-models';

import { VISITOR } from '../session/visitor';
import { PublicNavbar } from './public-navbar';

const links: NavLink<CommonKey>[] = [
  { labelKey: 'nav.start', link: '/', current: true },
  { labelKey: 'nav.cv', link: '/cv' },
];

async function setup(signedIn = false) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideI18nTesting(),
      {
        provide: VISITOR,
        useValue: signal({ signedIn, hasPanel: signedIn }),
      },
    ],
  });
  const fixture = TestBed.createComponent(PublicNavbar);
  fixture.componentRef.setInput('links', links);
  fixture.componentRef.setInput('secondaryAction', {
    labelKey: 'nav.login',
    link: '/login',
  });
  fixture.componentRef.setInput('primaryAction', {
    labelKey: 'nav.register',
    link: '/register',
  });
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el };
}

describe('PublicNavbar', () => {
  it('renders translated links and marks the current page', async () => {
    const { el } = await setup();
    const nav = el.querySelector('nav');
    expect(nav?.getAttribute('aria-label')).toBe('Główna nawigacja');
    const current = el.querySelector('[aria-current="page"]');
    expect(current?.textContent?.trim()).toBe('Start');
    expect(current?.getAttribute('href')).toBe('/');
    expect(el.textContent).toContain('CV i współpraca');
    expect(el.textContent).toContain('Zaloguj się');
    expect(el.textContent).toContain('Załóż konto');
  });

  it('opens and closes the mobile menu', async () => {
    const { fixture, el } = await setup();
    const button = el.querySelector<HTMLButtonElement>('[aria-expanded]');
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(
      el.querySelector(`#${button?.getAttribute('aria-controls')}`),
    ).toBeNull();

    button?.click();
    await fixture.whenStable();
    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(button?.getAttribute('aria-label')).toBe('Zamknij menu');
    const menu = el.querySelector(`#${button?.getAttribute('aria-controls')}`);
    expect(menu?.textContent).toContain('CV i współpraca');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(button?.getAttribute('aria-expanded')).toBe('false');
  });

  it('swaps guest options for the dashboard when signed in', async () => {
    const { el } = await setup(true);
    expect(el.textContent).not.toContain('Zaloguj się');
    expect(el.textContent).not.toContain('Załóż konto');
    // The landing page redirects a signed-in user, so its links are hidden.
    expect(el.querySelector('nav a[href="/"]:not([aria-label])')).toBeNull();
    expect(el.textContent).toContain('CV i współpraca');
    const dashboard = el.querySelector('a[href="/app/dashboard"]');
    expect(dashboard?.textContent?.trim()).toBe('Pulpit');
  });
});
