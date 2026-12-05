import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { PreferencesStore } from '@myapp/shared/state';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import { LanguageToggle } from './language-toggle';

describe('LanguageToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideI18nTesting()] });
  });

  it('switches to English and remembers the choice', async () => {
    // The app creates the store at start (app initializer).
    const preferences = TestBed.inject(PreferencesStore);
    const fixture = TestBed.createComponent(LanguageToggle);
    await fixture.whenStable();
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(button.textContent?.trim()).toBe('PL');
    expect(button.getAttribute('aria-label')).toBe(
      'Język: polski. Zmień na angielski',
    );

    button.click();
    await fixture.whenStable();
    expect(preferences.language()).toBe('en');
    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    expect(localStorage.getItem('lang')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });
});
