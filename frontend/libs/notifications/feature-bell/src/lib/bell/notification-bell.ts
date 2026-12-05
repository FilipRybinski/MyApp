import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBell,
  lucideMegaphone,
  lucideSparkles,
  lucideTrash2,
} from '@ng-icons/lucide';
import {
  type AppNotification,
  matchesFilter,
  NOTIFICATION_FILTERS,
  type NotificationFilter,
  NotificationStore,
} from '@myapp/notifications/data-access';
import { PreferencesStore } from '@myapp/shared/state';
import { HeaderMenus } from '@myapp/shared/ui-layout';
import type { CommonKey } from '@myapp/shared/util-i18n';
import { APP_PATHS } from '@myapp/shared/util-models';

import { pluralForm, relativeTime } from '../format';

const MENU_ID = 'notifications';

const FILTER_KEYS: Readonly<Record<NotificationFilter, CommonKey>> = {
  all: 'notifications.filters.all',
  updates: 'notifications.filters.updates',
  messages: 'notifications.filters.messages',
};

const TYPE_KEYS: Readonly<Record<AppNotification['type'], CommonKey>> = {
  update: 'notifications.types.update',
  admin: 'notifications.types.admin',
  user: 'notifications.types.user',
};

const REMOVED_KEYS: Readonly<Record<'one' | 'few' | 'many', CommonKey>> = {
  one: 'notifications.removed.one',
  few: 'notifications.removed.few',
  many: 'notifications.removed.many',
};

/**
 * The notification bell of every top bar (SPEC § 4.6): a 44x44 button with
 * the unread counter and a dropdown with tabs, the list, per-item delete,
 * "mark all read", "delete all" (confirmed) and "Cofnij". Closes on a click
 * outside, a second click on the bell and Esc.
 */
@Component({
  selector: 'app-notification-bell',
  imports: [RouterLink, TranslocoDirective, NgIcon],
  viewProviders: [
    provideIcons({ lucideBell, lucideMegaphone, lucideSparkles, lucideTrash2 }),
  ],
  templateUrl: './notification-bell.html',
  host: {
    class: 'relative inline-flex',
    'data-header-menu': MENU_ID,
    '(document:keydown.escape)': 'close()',
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class NotificationBell {
  protected readonly store = inject(NotificationStore);
  private readonly preferences = inject(PreferencesStore);
  private readonly menus = inject(HeaderMenus);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly open = this.menus.isOpen(MENU_ID);
  protected readonly filter = signal<NotificationFilter>('all');
  protected readonly confirmingRemoveAll = signal<boolean>(false);
  protected readonly filters = NOTIFICATION_FILTERS;
  protected readonly filterKeys = FILTER_KEYS;
  protected readonly typeKeys = TYPE_KEYS;
  protected readonly loginPath = APP_PATHS.login;
  protected readonly allNotificationsPath = `${APP_PATHS.app}/messages`;
  protected readonly panelId = `notification-panel-${nextId++}`;

  protected readonly visible = computed(() =>
    this.store
      .notifications()
      .filter((item) => matchesFilter(item, this.filter())),
  );
  protected readonly hasUnreadVisible = computed(() =>
    this.visible().some((item) => !item.read),
  );
  protected readonly badge = computed(() => {
    const count = this.store.unreadCount();
    return count > 99 ? '99+' : String(count);
  });
  protected readonly removedKey = computed<CommonKey>(
    () => REMOVED_KEYS[pluralForm(this.store.lastRemoved()?.length ?? 0)],
  );

  constructor() {
    // Fresh data each time the panel opens; a closed panel forgets the
    // pending confirmation.
    effect(() => {
      if (this.open()) {
        this.store.refresh();
      } else {
        this.confirmingRemoveAll.set(false);
      }
    });
  }

  protected toggle(): void {
    this.menus.toggle(MENU_ID);
  }

  protected close(): void {
    this.menus.close(MENU_ID);
  }

  protected onDocumentClick(event: MouseEvent): void {
    // Outside every bell: a layout can have two (mobile and desktop bar)
    // sharing one open state.
    const target = event.target;
    if (
      target instanceof Element &&
      !target.closest(`[data-header-menu="${MENU_ID}"]`)
    ) {
      this.close();
    }
  }

  protected time(item: AppNotification): string {
    return relativeTime(item.createdAt, this.preferences.language());
  }

  protected selectFilter(filter: NotificationFilter): void {
    this.filter.set(filter);
    this.confirmingRemoveAll.set(false);
  }

  /** Arrow keys move between the tabs (WAI-ARIA tabs pattern). */
  protected onTabKeydown(event: KeyboardEvent): void {
    const index = this.filters.indexOf(this.filter());
    const step =
      event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next =
      this.filters[(index + step + this.filters.length) % this.filters.length];
    this.selectFilter(next);
    this.host.nativeElement
      .querySelector<HTMLButtonElement>(`[data-filter="${next}"]`)
      ?.focus();
  }

  protected openItem(item: AppNotification): void {
    this.store.clearUndo();
    void this.store.markRead(item.id).catch(() => undefined);
  }

  protected removeItem(item: AppNotification): void {
    void this.store.remove(item.id).catch(() => undefined);
  }

  protected markAllRead(): void {
    this.store.clearUndo();
    void this.store.markAllRead(this.filter()).catch(() => undefined);
  }

  protected askRemoveAll(): void {
    this.store.clearUndo();
    this.confirmingRemoveAll.set(true);
  }

  protected removeAll(): void {
    this.confirmingRemoveAll.set(false);
    void this.store.removeAll(this.filter()).catch(() => undefined);
  }

  protected undo(): void {
    void this.store.undoRemove().catch(() => undefined);
  }
}

let nextId = 0;
