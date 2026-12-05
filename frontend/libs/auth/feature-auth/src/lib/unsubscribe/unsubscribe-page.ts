import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideBellOff, lucideCheck, lucideClock } from '@ng-icons/lucide';
import { AuthStore, isInvalidAccountLink } from '@myapp/auth/data-access';
import { preferencesEvents } from '@myapp/shared/state';
import { APP_PATHS } from '@myapp/shared/util-models';
import { injectDispatch } from '@ngrx/signals/events';
import { ZardButtonComponent } from '@zard/components/button';

import { SUBMIT_CLASS } from '../field-classes';
import { AuthLayout } from '../shared/auth-layout';
import { ScreenHeading } from '../shared/screen-heading';

type UnsubscribeState = 'ask' | 'done' | 'invalid';

/**
 * /unsubscribe?token=…: turns off notification e-mails from the e-mail link,
 * without signing in (SPEC § 4.7.2). Never on entry: mail scanners open
 * links, so the user confirms with a button first.
 */
@Component({
  selector: 'app-unsubscribe-page',
  imports: [
    RouterLink,
    TranslocoDirective,
    ZardButtonComponent,
    AuthLayout,
    ScreenHeading,
  ],
  viewProviders: [provideIcons({ lucideBellOff, lucideCheck, lucideClock })],
  templateUrl: './unsubscribe-page.html',
  host: { class: 'contents' },
})
export class UnsubscribePage {
  private readonly store = inject(AuthStore);
  private readonly dispatch = injectDispatch(preferencesEvents);

  /** Query parameter from the e-mail link (never shown or logged). */
  readonly token = input<string | undefined>(undefined);

  private readonly result = signal<'done' | 'invalid' | null>(null);
  protected readonly maskedEmail = signal<string>('');
  protected readonly sending = signal<boolean>(false);
  protected readonly preferencesPath = APP_PATHS.preferences;
  protected readonly homePath = APP_PATHS.home;
  protected readonly submitClass = SUBMIT_CLASS;

  protected state(): UnsubscribeState {
    return this.result() ?? (this.token() ? 'ask' : 'invalid');
  }

  constructor() {
    // A personal link: keep it out of search results.
    const meta = inject(Meta);
    meta.updateTag({ name: 'robots', content: 'noindex' });
    inject(DestroyRef).onDestroy(() => meta.removeTag('name="robots"'));
  }

  protected async unsubscribe(): Promise<void> {
    const token = this.token();
    if (!token || this.sending()) return;
    this.sending.set(true);
    try {
      this.maskedEmail.set(await this.store.unsubscribe(token));
      this.result.set('done');
      // Signed in on this device: the switch in /app/preferences follows.
      if (this.store.isAuthenticated()) {
        this.dispatch.emailNotificationsChanged(false);
      }
    } catch (error) {
      // Other errors: the snackbar says it, the button stays.
      if (isInvalidAccountLink(error)) this.result.set('invalid');
    } finally {
      this.sending.set(false);
    }
  }
}
