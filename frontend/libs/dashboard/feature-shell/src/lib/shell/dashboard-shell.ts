import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMenu, lucideX } from '@ng-icons/lucide';
import { Logo } from '@myapp/shared/ui';
import { HeaderActions } from '@myapp/shared/ui-layout';
import type { CommonKey } from '@myapp/shared/util-i18n';
import { APP_PATHS, type NavLink } from '@myapp/shared/util-models';
import { ZardSheetComponent } from '@zard/components/sheet';

import { GearMenu } from '../gear-menu/gear-menu';
import { AppSidebar } from '../sidebar/app-sidebar';

/**
 * Layout of /app: full-height sidebar on the left (from 640 px); above the
 * content the centered navigation with the bell and the gear on the right.
 * No theme toggle in the top bar: it is in the sidebar and under the gear.
 * Below 640 px a top bar (menu, logo, bell, gear); the menu opens the
 * sidebar in a sheet (theme and language are there).
 */
@Component({
  selector: 'app-dashboard-shell',
  imports: [
    RouterLink,
    RouterOutlet,
    TranslocoDirective,
    NgIcon,
    Logo,
    AppSidebar,
    GearMenu,
    HeaderActions,
    ZardSheetComponent,
  ],
  viewProviders: [provideIcons({ lucideMenu, lucideX })],
  templateUrl: './dashboard-shell.html',
  host: { class: 'flex min-h-dvh bg-background text-foreground' },
})
export class DashboardShell {
  protected readonly menuOpen = signal<boolean>(false);
  /** Logo: the signed-in user's start page (the landing page would redirect here anyway). */
  protected readonly homePath = APP_PATHS.dashboard;

  /**
   * Public pages a signed-in user can open. No links to the landing page
   * (Start, Offer): it is for guests and redirects back to the dashboard.
   */
  protected readonly navItems: readonly NavLink<CommonKey>[] = [
    { labelKey: 'nav.dashboard', link: APP_PATHS.dashboard },
    { labelKey: 'nav.about', link: APP_PATHS.cv },
    { labelKey: 'nav.contact', link: APP_PATHS.cv, fragment: 'contact' },
  ];
}
