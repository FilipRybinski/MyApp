import { DestroyRef, effect, inject, Service, untracked } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Events, injectDispatch } from '@ngrx/signals/events';
import {
  preferencesEvents,
  PreferencesStore,
  SnackbarStore,
} from '@myapp/shared/state';
import type { UserPreferences } from '@myapp/shared/util-models';

import { AuthApi } from './auth-api';
import { AuthStore } from './auth-store';

const FIELDS: readonly (keyof UserPreferences)[] = [
  'theme',
  'language',
  'emailNotifications',
];

/**
 * Keeps a signed-in user's preferences on the server (SPEC § 4.9):
 * - the server copy (IsAuthorized / SignIn) wins over the local one;
 * - every user change (top-bar toggles, /app/preferences) is already on
 *   screen (optimistic) and is saved with UpdatePreferences; a failed save
 *   puts back the last saved values and shows "Nie udało się zapisać".
 * Guests keep preferences in localStorage only (PreferencesStore).
 */
@Service()
export class PreferencesSync {
  private readonly api = inject(AuthApi);
  private readonly auth = inject(AuthStore);
  private readonly preferences = inject(PreferencesStore);
  private readonly snackbar = inject(SnackbarStore);
  private readonly transloco = inject(TranslocoService);
  private readonly dispatch = injectDispatch(preferencesEvents);

  /** What the server has; null for a guest. */
  private saved: UserPreferences | null = null;
  /** Saves run one after another, in the order of the changes. */
  private queue: Promise<boolean> = Promise.resolve(true);

  constructor() {
    effect(() => {
      const server = this.auth.user()?.preferences ?? null;
      untracked(() => this.adopt(server));
    });
    const subscription = inject(Events)
      .on(
        preferencesEvents.themeSelected,
        preferencesEvents.themeToggled,
        preferencesEvents.languageSelected,
        preferencesEvents.languageToggled,
        preferencesEvents.emailNotificationsChanged,
      )
      .subscribe(() => {
        this.queue = this.queue.then(() => this.save());
      });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  /**
   * Result of the changes made so far: true when saved (or nothing to save),
   * false when the save failed and was rolled back.
   */
  settled(): Promise<boolean> {
    return this.queue;
  }

  private adopt(server: UserPreferences | null): void {
    this.saved = server;
    if (server && !samePreferences(server, this.current())) {
      this.dispatch.serverPreferencesLoaded(server);
    }
  }

  private current(): UserPreferences {
    return {
      theme: this.preferences.theme(),
      language: this.preferences.language(),
      emailNotifications: this.preferences.emailNotifications(),
    };
  }

  private async save(): Promise<boolean> {
    const saved = this.saved;
    if (!saved || !this.auth.isAuthenticated()) return true;
    const current = this.current();
    const changes: Partial<UserPreferences> = {};
    let changed = false;
    for (const field of FIELDS) {
      if (current[field] !== saved[field]) {
        Object.assign(changes, { [field]: current[field] });
        changed = true;
      }
    }
    if (!changed) return true;
    try {
      this.saved = await this.api.updatePreferences(changes);
      return true;
    } catch {
      this.dispatch.serverPreferencesLoaded(saved);
      this.snackbar.error(
        this.transloco.translate('preferencesSave.failed.title'),
        this.transloco.translate('preferencesSave.failed.text'),
      );
      return false;
    }
  }
}

function samePreferences(a: UserPreferences, b: UserPreferences): boolean {
  return FIELDS.every((field) => a[field] === b[field]);
}
