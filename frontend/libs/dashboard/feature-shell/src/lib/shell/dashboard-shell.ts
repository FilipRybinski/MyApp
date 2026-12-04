import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMenu, lucideX } from '@ng-icons/lucide';
import { Logo, ThemeToggle } from '@myapp/shared/ui';
import type { CommonKey } from '@myapp/shared/util-i18n';
import { APP_PATHS, type NavLink } from '@myapp/shared/util-models';
import { ZardSheetComponent } from '@zard/components/sheet';

import { AppSidebar } from '../sidebar/app-sidebar';

/**
 * Layout of /app: full-height sidebar on the left (from 640 px), a top bar
 * with a menu button below 640 px that opens the sidebar in a sheet.
 */
@Component({
  selector: 'app-dashboard-shell',
  imports: [
    RouterLink,
    RouterOutlet,
    TranslocoDirective,
    NgIcon,
    Logo,
    ThemeToggle,
    AppSidebar,
    ZardSheetComponent,
  ],
  viewProviders: [provideIcons({ lucideMenu, lucideX })],
  templateUrl: './dashboard-shell.html',
  host: { class: 'flex min-h-dvh bg-background text-foreground' },
})
export class DashboardShell {
  protected readonly menuOpen = signal<boolean>(false);
  protected readonly homePath = APP_PATHS.home;

  protected readonly navItems: readonly NavLink<CommonKey>[] = [
    { labelKey: 'nav.start', link: APP_PATHS.home },
    { labelKey: 'nav.offer', link: APP_PATHS.home, fragment: 'modules' },
    { labelKey: 'nav.about', link: APP_PATHS.cv },
    { labelKey: 'nav.contact', link: APP_PATHS.cv, fragment: 'contact' },
  ];
}
