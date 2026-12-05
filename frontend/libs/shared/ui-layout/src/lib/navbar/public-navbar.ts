import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMenu, lucideX } from '@ng-icons/lucide';
import { LanguageToggle, Logo, ThemeToggle } from '@myapp/shared/ui';
import type { CommonKey } from '@myapp/shared/util-i18n';
import type { NavLink } from '@myapp/shared/util-models';

import { HeaderActions } from '../header-actions/header-actions';
import { DASHBOARD_ACTION, VISITOR, visibleLinks } from '../session/visitor';

/**
 * Centered "pill" navbar of the public pages: logo, links, separator, language
 * and theme toggles, actions. Below 640 px only the logo, the toggle and a menu button
 * stay; the button opens a menu under the bar with all links and actions.
 *
 * Signed in (VISITOR): no guest actions (login, register); with the panel
 * on, one "Dashboard" button instead and no links to the landing page
 * (it redirects to the dashboard).
 */
@Component({
  selector: 'app-public-navbar',
  imports: [
    RouterLink,
    TranslocoDirective,
    NgIcon,
    Logo,
    LanguageToggle,
    ThemeToggle,
    HeaderActions,
  ],
  viewProviders: [provideIcons({ lucideMenu, lucideX })],
  templateUrl: './public-navbar.html',
  host: {
    class: 'block',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class PublicNavbar {
  readonly links = input.required<readonly NavLink<CommonKey>[]>();
  /** Plain link shown to guests after the toggles, e.g. nav.login. */
  readonly secondaryAction = input<NavLink<CommonKey> | null>(null);
  /** Primary button at the end for guests, e.g. nav.register. */
  readonly primaryAction = input.required<NavLink<CommonKey>>();

  private readonly visitor = inject(VISITOR);
  protected readonly visibleLinks = computed(() =>
    visibleLinks(this.links(), this.visitor()),
  );
  protected readonly secondary = computed(() =>
    this.visitor().signedIn ? null : this.secondaryAction(),
  );
  protected readonly primary = computed(() => {
    const visitor = this.visitor();
    if (!visitor.signedIn) {
      return this.primaryAction();
    }
    return visitor.hasPanel ? DASHBOARD_ACTION : null;
  });

  protected readonly menuOpen = signal(false);
  protected readonly menuId = `public-menu-${nextId++}`;

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}

let nextId = 0;
