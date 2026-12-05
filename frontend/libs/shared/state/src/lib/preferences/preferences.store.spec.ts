import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { injectDispatch } from '@ngrx/signals/events';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import { preferencesEvents } from './preferences.events';
import { PreferencesStore } from './preferences.store';

function setup() {
  TestBed.configureTestingModule({ providers: [provideI18nTesting()] });
  const store = TestBed.inject(PreferencesStore);
  const dispatch = TestBed.runInInjectionContext(() =>
    injectDispatch(preferencesEvents),
  );
  TestBed.tick();
  return { store, dispatch };
}

describe('PreferencesStore', () => {
  beforeEach(() => localStorage.clear());

  it('starts dark and Polish, and applies it to the page', () => {
    const { store } = setup();
    expect(store.theme()).toBe('dark');
    expect(store.language()).toBe('pl');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.lang).toBe('pl');
  });

  it('restores the stored choice', () => {
    localStorage.setItem('theme', 'light');
    localStorage.setItem('lang', 'en');
    const { store } = setup();
    expect(store.theme()).toBe('light');
    expect(store.language()).toBe('en');
  });

  it('ignores invalid stored values', () => {
    localStorage.setItem('theme', 'purple');
    localStorage.setItem('lang', 'de');
    const { store } = setup();
    expect(store.theme()).toBe('dark');
    expect(store.language()).toBe('pl');
  });

  it('reduces theme events and remembers the result', () => {
    const { store, dispatch } = setup();
    dispatch.themeToggled();
    TestBed.tick();
    expect(store.theme()).toBe('light');
    expect(store.isDark()).toBe(false);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');

    dispatch.themeSelected('dark');
    TestBed.tick();
    expect(store.isDark()).toBe(true);
  });

  it('keeps <meta name="theme-color"> in sync with the background token', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
    const style = document.createElement('style');
    style.textContent =
      ':root { --background: rgb(1, 2, 3); } .dark { --background: rgb(4, 5, 6); }';
    document.head.append(style);
    try {
      const { dispatch } = setup();
      expect(meta.getAttribute('content')).toBe('rgb(4, 5, 6)');

      dispatch.themeToggled();
      TestBed.tick();
      expect(meta.getAttribute('content')).toBe('rgb(1, 2, 3)');
    } finally {
      meta.remove();
      style.remove();
    }
  });

  it('does not touch the language when only the theme changes', () => {
    const { dispatch } = setup();
    const setActiveLang = vi.spyOn(
      TestBed.inject(TranslocoService),
      'setActiveLang',
    );
    dispatch.themeToggled();
    TestBed.tick();
    expect(setActiveLang).not.toHaveBeenCalled();
  });

  it('switches the theme in one view transition, but not on start', () => {
    const startViewTransition = vi.fn((update: () => void) => {
      update();
    });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    });
    try {
      const { dispatch } = setup();
      expect(startViewTransition).not.toHaveBeenCalled();

      dispatch.themeToggled();
      TestBed.tick();
      expect(startViewTransition).toHaveBeenCalledTimes(1);
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    } finally {
      Reflect.deleteProperty(document, 'startViewTransition');
    }
  });

  it('reduces language events and switches Transloco', () => {
    const { store, dispatch } = setup();
    dispatch.languageToggled();
    TestBed.tick();
    expect(store.language()).toBe('en');
    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('en');
    expect(localStorage.getItem('lang')).toBe('en');

    dispatch.languageSelected('pl');
    TestBed.tick();
    expect(document.documentElement.lang).toBe('pl');
  });

  it('follows the device in the system theme; the toggle picks a fixed one', () => {
    localStorage.setItem('theme', 'system');
    const { store, dispatch } = setup();
    expect(store.theme()).toBe('system');
    dispatch.systemThemeChanged(true);
    TestBed.tick();
    expect(store.resolvedTheme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    dispatch.systemThemeChanged(false);
    TestBed.tick();
    expect(store.isDark()).toBe(false);

    dispatch.themeToggled();
    TestBed.tick();
    expect(store.theme()).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('remembers the e-mail notifications switch', () => {
    const { store, dispatch } = setup();
    expect(store.emailNotifications()).toBe(true);
    dispatch.emailNotificationsChanged(false);
    TestBed.tick();
    expect(store.emailNotifications()).toBe(false);
    expect(localStorage.getItem('emailNotifications')).toBe('false');
  });
});
