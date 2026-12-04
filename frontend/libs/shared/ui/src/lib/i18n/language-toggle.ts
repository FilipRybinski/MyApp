import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { injectDispatch } from '@ngrx/signals/events';
import { preferencesEvents } from '@myapp/shared/state';

/** Switches the UI between Polish and English (shows the target language). */
@Component({
  selector: 'app-language-toggle',
  imports: [TranslocoDirective],
  template: `
    <button
      *transloco="let t"
      type="button"
      class="inline-flex size-11 items-center justify-center rounded-lg text-[13px] font-semibold text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      [attr.aria-label]="t('language.switch')"
      (click)="dispatch.languageToggled()"
    >
      {{ t('language.short') }}
    </button>
  `,
})
export class LanguageToggle {
  protected readonly dispatch = injectDispatch(preferencesEvents);
}
