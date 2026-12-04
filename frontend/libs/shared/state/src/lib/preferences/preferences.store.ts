import { DOCUMENT } from '@angular/common';
import { computed, effect, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import type { AppTheme } from '@myapp/shared/util-models';
import { signalStore, withComputed, withHooks, withState } from '@ngrx/signals';
import { on, withReducer } from '@ngrx/signals/events';

import { preferencesEvents } from './preferences.events';
import {
  type PreferencesState,
  readStoredPreferences,
  storePreferences,
} from './preferences-storage';

/**
 * Global UI preferences (Redux style on signals): events → reducer → state.
 * The state is the single source of truth; the hook applies it to the page
 * (`.dark` class, Transloco, `<html lang>`) and to localStorage.
 */
export const PreferencesStore = signalStore(
  { providedIn: 'root' },
  withState<PreferencesState>(readStoredPreferences),
  withReducer(
    on(preferencesEvents.themeSelected, ({ payload }) => ({ theme: payload })),
    on(preferencesEvents.themeToggled, (_, state) => ({
      theme: state.theme === 'dark' ? 'light' : 'dark',
    })),
    on(preferencesEvents.languageSelected, ({ payload }) => ({
      language: payload,
    })),
    on(preferencesEvents.languageToggled, (_, state) => ({
      language: state.language === 'pl' ? 'en' : 'pl',
    })),
  ),
  withComputed(({ theme }) => ({
    isDark: computed(() => theme() === 'dark'),
  })),
  withHooks({
    onInit(store) {
      const document = inject(DOCUMENT);
      const root = document.documentElement;
      const transloco = inject(TranslocoService);
      // Separate effects: a theme switch must not re-run the language
      // switch (Transloco re-emits and every translated text re-renders).
      let themeApplied = false;
      effect(() => {
        const theme = store.theme();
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
        storePreferences({ theme: store.theme(), language: store.language() });
      });
    },
  }),
);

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
