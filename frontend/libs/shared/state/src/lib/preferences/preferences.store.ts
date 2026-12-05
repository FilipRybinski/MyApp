import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, effect, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import type { AppTheme } from '@myapp/shared/util-models';
import { signalStore, withComputed, withHooks, withState } from '@ngrx/signals';
import { injectDispatch, on, withReducer } from '@ngrx/signals/events';

import { preferencesEvents } from './preferences.events';
import {
  type PreferencesState,
  readStoredPreferences,
  storePreferences,
} from './preferences-storage';

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

interface PreferencesStoreState extends PreferencesState {
  /** The device prefers dark (used by the `system` theme). */
  systemDark: boolean;
}

function prefersDark(): boolean {
  return globalThis.matchMedia?.(DARK_SCHEME_QUERY).matches ?? false;
}

function resolveTheme(state: PreferencesStoreState): AppTheme {
  if (state.theme === 'system') return state.systemDark ? 'dark' : 'light';
  return state.theme;
}

/**
 * Global UI preferences (Redux style on signals): events → reducer → state.
 * The state is the single source of truth for the top-bar toggles and the
 * /app/preferences view; the hook applies it to the page (`.dark` class,
 * Transloco, `<html lang>`) and to localStorage.
 */
export const PreferencesStore = signalStore(
  { providedIn: 'root' },
  withState<PreferencesStoreState>(() => ({
    ...readStoredPreferences(),
    systemDark: prefersDark(),
  })),
  withReducer(
    on(preferencesEvents.themeSelected, ({ payload }) => ({ theme: payload })),
    // From the "system" theme too: to the opposite of what is on screen.
    on(preferencesEvents.themeToggled, (_, state) => ({
      theme: resolveTheme(state) === 'dark' ? 'light' : 'dark',
    })),
    on(preferencesEvents.systemThemeChanged, ({ payload }) => ({
      systemDark: payload,
    })),
    on(preferencesEvents.emailNotificationsChanged, ({ payload }) => ({
      emailNotifications: payload,
    })),
    on(preferencesEvents.languageSelected, ({ payload }) => ({
      language: payload,
    })),
    on(preferencesEvents.languageToggled, (_, state) => ({
      language: state.language === 'pl' ? 'en' : 'pl',
    })),
    on(preferencesEvents.serverPreferencesLoaded, ({ payload }) => ({
      theme: payload.theme,
      language: payload.language,
      emailNotifications: payload.emailNotifications,
    })),
  ),
  withComputed(({ theme, systemDark }) => {
    const resolvedTheme = computed<AppTheme>(() => {
      const choice = theme();
      if (choice === 'system') return systemDark() ? 'dark' : 'light';
      return choice;
    });
    return {
      /** The theme on screen (the `system` choice resolved). */
      resolvedTheme,
      isDark: computed(() => resolvedTheme() === 'dark'),
    };
  }),
  withHooks({
    onInit(store) {
      const document = inject(DOCUMENT);
      const root = document.documentElement;
      const transloco = inject(TranslocoService);
      watchSystemTheme(document, injectDispatch(preferencesEvents));
      // Separate effects: a theme switch must not re-run the language
      // switch (Transloco re-emits and every translated text re-renders).
      let themeApplied = false;
      effect(() => {
        const theme = store.resolvedTheme();
        const apply = () => applyTheme(document, theme);
        if (themeApplied) switchWithTransition(document, apply);
        else apply();
        themeApplied = true;
      });
      effect(() => {
        const language = store.language();
        root.lang = language;
        transloco.setActiveLang(language);
      });
      effect(() => {
        storePreferences({
          theme: store.theme(),
          language: store.language(),
          emailNotifications: store.emailNotifications(),
        });
      });
    },
  }),
);

/** Follows the device's light/dark setting while the app runs. */
function watchSystemTheme(
  document: Document,
  dispatch: { systemThemeChanged(dark: boolean): void },
): void {
  const query = document.defaultView?.matchMedia?.(DARK_SCHEME_QUERY);
  if (!query) return;
  const onChange = (event: MediaQueryListEvent) =>
    dispatch.systemThemeChanged(event.matches);
  query.addEventListener('change', onChange);
  inject(DestroyRef).onDestroy(() =>
    query.removeEventListener('change', onChange),
  );
}

function applyTheme(document: Document, theme: AppTheme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  syncThemeColor(document);
}

/**
 * Smooth theme change (SPEC §2) as one cross-fade of two page snapshots
 * (View Transitions API, runs on the GPU; duration in theme base.css).
 * Animating the colors of every element instead repainted the whole page
 * on each frame and made the switch stutter. Without the API, or with
 * reduced motion, the theme changes at once.
 */
function switchWithTransition(document: Document, apply: () => void): void {
  const reducedMotion = document.defaultView?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  if (typeof document.startViewTransition !== 'function' || reducedMotion) {
    apply();
    return;
  }
  document.startViewTransition(apply);
}

/**
 * Browser / installed-app (PWA) UI color: `<meta name="theme-color">` follows
 * the `--background` token of the active theme. No-op without the meta tag or
 * the stylesheet (tests).
 */
function syncThemeColor(document: Document): void {
  const meta = document.querySelector('meta[name="theme-color"]');
  const view = document.defaultView;
  if (!meta || !view) return;
  const background = view
    .getComputedStyle(document.documentElement)
    .getPropertyValue('--background')
    .trim();
  if (background) meta.setAttribute('content', background);
}

/** Instance type of the store (for parameters and fields). */
export type PreferencesStore = InstanceType<typeof PreferencesStore>;
