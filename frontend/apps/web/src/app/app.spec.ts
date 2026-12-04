import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { injectDispatch } from '@ngrx/signals/events';
import { preferencesEvents, PreferencesStore } from '@myapp/shared/state';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import { App } from './app';

/** jsdom has no matchMedia; ZardDarkMode and the toaster need one. */
function stubMatchMedia(): void {
  const mediaQueryList = (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    // Deprecated, but Angular CDK BreakpointObserver still calls them.
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    addListener: () => undefined,
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    removeListener: () => undefined,
    dispatchEvent: () => false,
  });
  vi.stubGlobal('matchMedia', mediaQueryList);
}

describe('App', () => {
  beforeEach(() => {
    stubMatchMedia();
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideI18nTesting()],
    });
  });

  it('starts in dark mode when nothing is stored', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(TestBed.inject(PreferencesStore).theme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('toggles the theme', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const preferences = TestBed.inject(PreferencesStore);
    TestBed.runInInjectionContext(() =>
      injectDispatch(preferencesEvents),
    ).themeToggled();
    await fixture.whenStable();
    expect(preferences.theme()).toBe('light');
    expect(fixture.nativeElement.querySelector('z-sonner')).not.toBeNull();
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
