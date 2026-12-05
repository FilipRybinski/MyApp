import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthStore, type Identity } from '@myapp/auth/data-access';
import { HeaderMenus } from '@myapp/shared/ui-layout';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import dashboardPl from '../../i18n/pl.json';
import { GearMenu } from './gear-menu';

const user: Identity = {
  id: '1',
  email: 'ala@example.pl',
  name: 'Ala',
  surname: 'Kowalska',
};

describe('GearMenu', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideI18nTesting({ dashboard: dashboardPl }),
        { provide: AuthStore, useValue: { user: signal(user) } },
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(GearMenu);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const button = () =>
      el.querySelector<HTMLButtonElement>(
        'button[aria-label="Ustawienia konta"]',
      );
    return { fixture, el, button };
  }

  it('opens the account menu with the user and "Preferencje"', async () => {
    const { fixture, el, button } = await render();
    button()?.click();
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-expanded')).toBe('true');
    const menu = el.querySelector('[role="menu"]');
    expect(menu?.textContent).toContain('Ala Kowalska');
    expect(menu?.textContent).toContain('ala@example.pl');
    const item = menu?.querySelector('a[role="menuitem"]');
    expect(item?.getAttribute('href')).toBe('/app/preferences');
    expect(item?.textContent).toContain('Motyw, język i więcej');
  });

  it('closes when another top-bar menu opens, and on Esc', async () => {
    const { fixture, el, button } = await render();
    const menus = TestBed.inject(HeaderMenus);
    button()?.click();
    await fixture.whenStable();
    menus.toggle('notifications');
    await fixture.whenStable();
    expect(el.querySelector('[role="menu"]')).toBeNull();

    button()?.click();
    await fixture.whenStable();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(el.querySelector('[role="menu"]')).toBeNull();
  });

  it('stays open when the layout has a second gear (mobile + desktop bar)', async () => {
    const first = TestBed.createComponent(GearMenu);
    const second = TestBed.createComponent(GearMenu);
    document.body.append(first.nativeElement, second.nativeElement);
    await first.whenStable();
    first.nativeElement.querySelector('button')?.click();
    await first.whenStable();
    await second.whenStable();
    expect(first.nativeElement.querySelector('[role="menu"]')).not.toBeNull();
    first.nativeElement.remove();
    second.nativeElement.remove();
  });
});
