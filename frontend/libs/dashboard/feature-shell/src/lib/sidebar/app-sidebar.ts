import { Component, computed, inject, output } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCalendar,
  lucideFile,
  lucideFolder,
  lucideHouse,
  lucideLogOut,
  lucideMessageSquare,
  lucideSlidersHorizontal,
} from '@ng-icons/lucide';
import { AuthStore } from '@myapp/auth/data-access';
import { LanguageToggle, Logo, ThemeToggle } from '@myapp/shared/ui';
import { APP_PATHS } from '@myapp/shared/util-models';
import { ZardAvatarComponent } from '@zard/components/avatar';

import { APP_MODULES } from '../modules';
import { fullName, initials } from '../user-display';

/** Sidebar content: logo, module navigation, theme switch, profile. */
@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    TranslocoDirective,
    NgIcon,
    LanguageToggle,
    Logo,
    ThemeToggle,
    ZardAvatarComponent,
  ],
  viewProviders: [
    provideIcons({
      lucideCalendar,
      lucideFile,
      lucideFolder,
      lucideHouse,
      lucideLogOut,
      lucideMessageSquare,
      lucideSlidersHorizontal,
    }),
  ],
  templateUrl: './app-sidebar.html',
  host: { class: 'flex h-full flex-col bg-sidebar text-sidebar-foreground' },
})
export class AppSidebar {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  /** Emits after a navigation link was used (the mobile sheet closes). */
  readonly navigated = output<void>();

  protected readonly modules = APP_MODULES;
  protected readonly appPath = APP_PATHS.app;
  protected readonly dashboardPath = APP_PATHS.dashboard;
  protected readonly user = this.auth.user;
  protected readonly fullName = computed(() => fullName(this.user()));
  protected readonly initials = computed(() => initials(this.user()));

  protected async logout(): Promise<void> {
    await this.auth.logout();
    this.navigated.emit();
    await this.router.navigateByUrl(APP_PATHS.home);
  }
}
