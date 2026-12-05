import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSettings, lucideSlidersHorizontal } from '@ng-icons/lucide';
import { AuthStore } from '@myapp/auth/data-access';
import { HeaderMenus } from '@myapp/shared/ui-layout';
import { APP_PATHS } from '@myapp/shared/util-models';
import { ZardAvatarComponent } from '@zard/components/avatar';

import { fullName, initials } from '../user-display';

const MENU_ID = 'gear';

/**
 * The gear of the panel top bar (SPEC § 4.9): account menu with the user and
 * "Preferencje". Opening it closes the bell and the other way round
 * (HeaderMenus). Closes on Esc, a click outside or choosing an item.
 */
@Component({
  selector: 'app-gear-menu',
  imports: [RouterLink, TranslocoDirective, NgIcon, ZardAvatarComponent],
  viewProviders: [provideIcons({ lucideSettings, lucideSlidersHorizontal })],
  template: `
    <ng-container *transloco="let t">
      <button
        type="button"
        class="inline-flex size-11 flex-none items-center justify-center rounded-[10px] border border-border bg-card text-foreground outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-haspopup="menu"
        [attr.aria-expanded]="open()"
        [attr.aria-label]="t('dashboard.gear.label')"
        (click)="menus.toggle(menuId)"
      >
        <ng-icon name="lucideSettings" size="20" aria-hidden="true" />
      </button>
      @if (open()) {
        <div
          role="menu"
          [attr.aria-label]="t('dashboard.gear.label')"
          class="absolute end-0 top-[calc(100%+10px)] z-50 w-[min(300px,calc(100vw-32px))] overflow-hidden rounded-[14px] border border-border bg-card text-sm text-card-foreground shadow-dropdown"
        >
          @if (user(); as u) {
            <div
              class="flex items-center gap-3 border-b border-border px-4 py-3.5"
            >
              <z-avatar [zFallback]="initials()" [zAlt]="name()" />
              <div class="flex min-w-0 flex-col">
                <span class="truncate font-semibold">{{ name() }}</span>
                <span class="truncate text-xs text-muted-foreground">{{
                  u.email
                }}</span>
              </div>
            </div>
          }
          <div class="p-1.5">
            <a
              role="menuitem"
              [routerLink]="preferencesPath"
              class="flex min-h-12 items-center gap-3 rounded-lg px-2.5 py-2 outline-none hover:bg-accent focus-visible:bg-accent"
              (click)="menus.close(menuId)"
            >
              <span
                class="flex size-9 flex-none items-center justify-center rounded-[10px] bg-accent text-brand"
              >
                <ng-icon
                  name="lucideSlidersHorizontal"
                  size="18"
                  aria-hidden="true"
                />
              </span>
              <span class="flex flex-col">
                <span class="font-semibold">{{
                  t('dashboard.gear.preferences')
                }}</span>
                <span class="text-xs text-muted-foreground">{{
                  t('dashboard.gear.preferencesHint')
                }}</span>
              </span>
            </a>
          </div>
        </div>
      }
    </ng-container>
  `,
  host: {
    class: 'relative inline-flex',
    'data-header-menu': MENU_ID,
    '(document:keydown.escape)': 'menus.close(menuId)',
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class GearMenu {
  protected readonly menus = inject(HeaderMenus);
  private readonly auth = inject(AuthStore);

  protected readonly menuId = MENU_ID;
  protected readonly open = this.menus.isOpen(MENU_ID);
  protected readonly preferencesPath = APP_PATHS.preferences;
  protected readonly user = this.auth.user;
  protected readonly name = computed(() => fullName(this.user()));
  protected readonly initials = computed(() => initials(this.user()));

  protected onDocumentClick(event: MouseEvent): void {
    // Outside every gear: the panel has one in the mobile and one in the
    // desktop bar, sharing one open state.
    const target = event.target;
    if (
      target instanceof Element &&
      !target.closest(`[data-header-menu="${MENU_ID}"]`)
    ) {
      this.menus.close(MENU_ID);
    }
  }
}
