import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLanguages } from '@ng-icons/lucide';
import { injectDispatch } from '@ngrx/signals/events';
import { preferencesEvents } from '@myapp/shared/state';

/**
 * "PL / EN" button: shows the current language and switches to the other one
 * (same state as the language choice in /app/preferences).
 * `icon` (default): 44x44 button for top bars; `row`: a full-width menu row
 * ("Język … PL") for mobile menus.
 */
@Component({
  selector: 'app-language-toggle',
  imports: [TranslocoDirective, NgIcon],
  viewProviders: [provideIcons({ lucideLanguages })],
  template: `
    <ng-container *transloco="let t">
      @if (variant() === 'row') {
        <button
          type="button"
          class="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2.5 text-sm font-medium text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          [attr.aria-label]="t('language.switch')"
          (click)="dispatch.languageToggled()"
        >
          <span class="flex items-center gap-2">
            <ng-icon name="lucideLanguages" size="18" aria-hidden="true" />
            {{ t('language.menuLabel') }}
          </span>
          <span class="text-[13px] font-bold text-foreground">{{
            t('language.short')
          }}</span>
        </button>
      } @else {
        <button
          type="button"
          class="inline-flex size-11 items-center justify-center rounded-lg text-[13px] font-bold text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          [attr.aria-label]="t('language.switch')"
          (click)="dispatch.languageToggled()"
        >
          {{ t('language.short') }}
        </button>
      }
    </ng-container>
  `,
})
export class LanguageToggle {
  protected readonly dispatch = injectDispatch(preferencesEvents);
  readonly variant = input<'icon' | 'row'>('icon');
}
