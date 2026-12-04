import { TestBed } from '@angular/core/testing';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import { ThemeToggle } from './theme-toggle';
import { PreferencesStore } from '@myapp/shared/state';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideI18nTesting()] });
  });

  it('defaults to dark and toggles with the icon button', async () => {
    const fixture = TestBed.createComponent(ThemeToggle);
    await fixture.whenStable();
    const preferences = TestBed.inject(PreferencesStore);
    expect(preferences.theme()).toBe('dark');

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe(
      'Przełącz tryb jasny / ciemny',
    );
    button.click();
    await fixture.whenStable();
    expect(preferences.theme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('renders a labelled switch in the switch variant', async () => {
    const fixture = TestBed.createComponent(ThemeToggle);
    fixture.componentRef.setInput('variant', 'switch');
    await fixture.whenStable();
    const toggle: HTMLButtonElement =
      fixture.nativeElement.querySelector('[role="switch"]');
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('Tryb ciemny');

    toggle.click();
    await fixture.whenStable();
    expect(TestBed.inject(PreferencesStore).theme()).toBe('light');
    expect(toggle.getAttribute('aria-checked')).toBe('false');
  });
});
