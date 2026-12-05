import { Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMailCheck } from '@ng-icons/lucide';

import type { Cooldown } from './cooldown';
import { LINK_CLASS } from '../field-classes';

/**
 * "Sprawdź skrzynkę" box after a link was sent, with "wyślij ponownie"
 * blocked by the cooldown (the backend sends at most one link a minute).
 */
@Component({
  selector: 'app-inbox-status',
  imports: [TranslocoDirective, NgIcon],
  viewProviders: [provideIcons({ lucideMailCheck })],
  template: `
    <ng-container *transloco="let t">
      <div
        role="status"
        class="flex items-start gap-3 rounded-xl border border-border bg-soft p-4"
      >
        <span
          class="flex size-9 flex-none items-center justify-center rounded-[10px] bg-accent text-brand"
        >
          <ng-icon name="lucideMailCheck" size="18" aria-hidden="true" />
        </span>
        <div class="flex flex-col gap-1">
          <span class="font-semibold">{{ t('auth.inbox.title') }}</span>
          <span class="text-sm leading-relaxed text-muted-foreground">{{
            text()
          }}</span>
        </div>
      </div>
      <p class="m-0 text-sm text-muted-foreground">
        {{ t('auth.inbox.spam') }}
        @if (cooldown().active()) {
          <span aria-live="polite"
            >{{ t('auth.inbox.resendIn') }}
            <strong class="text-foreground">{{
              cooldown().label()
            }}</strong>.</span
          >
        } @else {
          <button
            type="button"
            [class]="linkClass"
            [disabled]="sending()"
            (click)="resend.emit()"
          >
            {{ t('auth.inbox.resend') }}</button>.
        }
      </p>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-4' },
})
export class InboxStatus {
  /** The (translated) sentence under "Sprawdź skrzynkę". */
  readonly text = input.required<string>();
  readonly cooldown = input.required<Cooldown>();
  readonly sending = input<boolean>(false);
  readonly resend = output<void>();

  protected readonly linkClass = LINK_CLASS;
}
