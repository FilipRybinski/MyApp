import { Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideClock } from '@ng-icons/lucide';

import type { AuthKey } from '../auth-keys';
import { AuthFooterLinks } from '../shared/auth-footer-links';
import { ScreenHeading } from '../shared/screen-heading';
import { type LinkKind, SendLinkForm } from '../shared/send-link-form';

interface ExpiredTexts {
  heading: AuthKey;
  lead: AuthKey;
  hint: AuthKey;
  sent: AuthKey;
}

const TEXTS: Readonly<Record<LinkKind, ExpiredTexts>> = {
  confirm: {
    heading: 'auth.expired.confirm.heading',
    lead: 'auth.expired.confirm.lead',
    hint: 'auth.expired.confirm.hint',
    sent: 'auth.expired.confirm.sent',
  },
  reset: {
    heading: 'auth.expired.reset.heading',
    lead: 'auth.expired.reset.lead',
    hint: 'auth.expired.reset.hint',
    sent: 'auth.expired.reset.sent',
  },
};

/**
 * "Link wygasł": the e-mail link was wrong, expired or already used
 * (400 InvalidAccountLink). Offers a new link (SPEC § 4.7).
 */
@Component({
  selector: 'app-link-expired',
  imports: [TranslocoDirective, AuthFooterLinks, ScreenHeading, SendLinkForm],
  viewProviders: [provideIcons({ lucideClock })],
  template: `
    <ng-container *transloco="let t">
      <app-screen-heading
        icon="lucideClock"
        [title]="t(texts().heading)"
        [lead]="t(texts().lead)"
      />
      <app-send-link-form
        [kind]="kind()"
        [hint]="texts().hint"
        submitLabel="auth.expired.submit"
        [sentText]="texts().sent"
      />
      <app-auth-footer-links />
    </ng-container>
  `,
  host: { class: 'contents' },
})
export class LinkExpired {
  readonly kind = input.required<LinkKind>();
  protected readonly texts = computed(() => TEXTS[this.kind()]);
}
