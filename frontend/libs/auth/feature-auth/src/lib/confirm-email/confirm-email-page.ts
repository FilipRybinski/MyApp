import { Component, inject, input, type OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideCircleAlert,
  lucideLoaderCircle,
} from '@ng-icons/lucide';
import { AuthStore, isInvalidAccountLink } from '@myapp/auth/data-access';
import { APP_PATHS } from '@myapp/shared/util-models';
import { ZardButtonComponent } from '@zard/components/button';

import type { AuthKey } from '../auth-keys';
import { SUBMIT_CLASS } from '../field-classes';
import { LinkExpired } from '../link-expired/link-expired';
import { AuthLayout } from '../shared/auth-layout';
import { ScreenHeading } from '../shared/screen-heading';

type ConfirmState = 'loading' | 'confirmed' | 'expired' | 'error';

/**
 * /confirm-email?token=…: confirms the address once on entry (the token
 * works only once, so never on re-render). The user is not signed in
 * afterwards (SPEC § 4.7).
 */
@Component({
  selector: 'app-confirm-email-page',
  imports: [
    RouterLink,
    TranslocoDirective,
    NgIcon,
    ZardButtonComponent,
    AuthLayout,
    LinkExpired,
    ScreenHeading,
  ],
  viewProviders: [
    provideIcons({ lucideCheck, lucideCircleAlert, lucideLoaderCircle }),
  ],
  templateUrl: './confirm-email-page.html',
  host: { class: 'contents' },
})
export class ConfirmEmailPage implements OnInit {
  private readonly store = inject(AuthStore);

  /** Query parameter from the e-mail link. */
  readonly token = input<string | undefined>(undefined);

  protected readonly state = signal<ConfirmState>('loading');
  protected readonly isAuthenticated = this.store.isAuthenticated;
  protected readonly loginPath = APP_PATHS.login;
  protected readonly appPath = APP_PATHS.app;
  protected readonly submitClass = SUBMIT_CLASS;
  protected readonly steps: readonly AuthKey[] = [
    'auth.confirm.steps.one',
    'auth.confirm.steps.two',
    'auth.confirm.steps.three',
  ];

  /** Once per visit (the route input is set by then), never per render. */
  ngOnInit(): void {
    void this.confirm();
  }

  protected retry(): void {
    void this.confirm();
  }

  private async confirm(): Promise<void> {
    const token = this.token();
    if (!token) {
      this.state.set('expired');
      return;
    }
    this.state.set('loading');
    try {
      await this.store.confirmEmail(token);
      this.state.set('confirmed');
    } catch (error) {
      // 4xx other than InvalidAccountLink is an empty/invalid token: also expired.
      this.state.set(
        isInvalidAccountLink(error) || !isServerSide(error)
          ? 'expired'
          : 'error',
      );
    }
  }
}

/** Network or 5xx: the token was probably not used, a retry may work. */
function isServerSide(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    (error.status === 0 || error.status >= 500)
  );
}
