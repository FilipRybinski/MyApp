import { Component, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMoon, lucideSun } from '@ng-icons/lucide';
import { injectDispatch } from '@ngrx/signals/events';
import { preferencesEvents, PreferencesStore } from '@myapp/shared/state';

import { ZardSwitchComponent } from '../components/switch';

/**
 * Theme switch. `icon` (default): a 44x44 icon button with an aria-label.
 * `switch`: a labelled switch (theme.dark), role="switch" with aria-checked.
 */
@Component({
  selector: 'app-theme-toggle',
  imports: [NgIcon, TranslocoDirective, ZardSwitchComponent],
  viewProviders: [provideIcons({ lucideMoon, lucideSun })],
  template: `
    <ng-container *transloco="let t">
      @if (variant() === 'switch') {
        <div class="flex min-h-11 items-center justify-between gap-3">
          <span
            class="flex items-center gap-2 text-sm font-medium text-muted-foreground"
          >
            <ng-icon name="lucideMoon" size="18" aria-hidden="true" />
            <span aria-hidden="true">{{ t('theme.dark') }}</span>
          </span>
          <z-switch
            [zChecked]="preferences.isDark()"
            (zCheckedChange)="dispatch.themeSelected($event ? 'dark' : 'light')"
          >
            <span class="sr-only">{{ t('theme.dark') }}</span>
          </z-switch>
        </div>
      } @else {
        <button
          type="button"
          class="inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          [attr.aria-label]="t('theme.toggle')"
          (click)="dispatch.themeToggled()"
        >
          <ng-icon
            [name]="preferences.isDark() ? 'lucideSun' : 'lucideMoon'"
            size="18"
            aria-hidden="true"
          />
        </button>
      }
    </ng-container>
  `,
})
export class ThemeToggle {
  protected readonly preferences = inject(PreferencesStore);
  protected readonly dispatch = injectDispatch(preferencesEvents);
  readonly variant = input<'icon' | 'switch'>('icon');
}
