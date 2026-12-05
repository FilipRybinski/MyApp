import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideCheck } from '@ng-icons/lucide';
import { LanguageToggle, Logo, ThemeToggle } from '@myapp/shared/ui';
import { HeaderActions } from '@myapp/shared/ui-layout';

import type { AuthKey } from '../auth-keys';

/**
 * Layout of every auth screen (login, register, e-mail links): the brand
 * panel on the left (hidden below 640 px), a top bar (back link, language,
 * theme, bell) and the content in a centered card.
 */
@Component({
  selector: 'app-auth-layout',
  imports: [
    RouterLink,
    TranslocoDirective,
    NgIcon,
    Logo,
    LanguageToggle,
    ThemeToggle,
    HeaderActions,
  ],
  viewProviders: [provideIcons({ lucideArrowLeft, lucideCheck })],
  templateUrl: './auth-layout.html',
  host: { class: 'flex min-h-dvh flex-wrap bg-background text-foreground' },
})
export class AuthLayout {
  protected readonly year: number = new Date().getFullYear();

  protected readonly perks: readonly AuthKey[] = [
    'auth.page.perks.free',
    'auth.page.perks.browser',
    'auth.page.perks.voice',
  ];
}
