import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideKeyRound } from '@ng-icons/lucide';

import { AuthFooterLinks } from '../shared/auth-footer-links';
import { AuthLayout } from '../shared/auth-layout';
import { emailFromState } from '../shared/navigation-state';
import { ScreenHeading } from '../shared/screen-heading';
import { SendLinkForm } from '../shared/send-link-form';

/** /forgot-password: asks for a password reset link (SPEC § 4.7). */
@Component({
  selector: 'app-forgot-password-page',
  imports: [
    TranslocoDirective,
    AuthLayout,
    AuthFooterLinks,
    ScreenHeading,
    SendLinkForm,
  ],
  viewProviders: [provideIcons({ lucideKeyRound })],
  template: `
    <app-auth-layout *transloco="let t">
      <app-screen-heading
        icon="lucideKeyRound"
        [title]="t('auth.forgot.heading')"
        [lead]="t('auth.forgot.lead')"
      />
      <app-send-link-form
        kind="reset"
        [email]="email"
        hint="auth.forgot.hint"
        submitLabel="auth.forgot.submit"
        sentText="auth.forgot.sent"
      />
      <app-auth-footer-links />
    </app-auth-layout>
  `,
  host: { class: 'contents' },
})
export class ForgotPasswordPage {
  /** E-mail typed on the login form (navigation state). */
  protected readonly email = emailFromState(
    inject(DOCUMENT).defaultView?.history.state,
  );
}
