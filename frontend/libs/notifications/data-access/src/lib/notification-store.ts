import { computed, effect, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withProps,
  withState,
} from '@ngrx/signals';
import { AuthStore } from '@myapp/auth/data-access';
import { injectQuery, QueryClient } from '@tanstack/angular-query';

import { readGuestState, storeGuestState } from './guest-storage';
import {
  type AppNotification,
  matchesFilter,
  type NotificationFilter,
} from './models';
import { NotificationApi } from './notification-api';

/** Who the list is for: guests see public notifications only. */
type Audience = 'guest' | 'user';

type ListKey = readonly ['notifications', 'list', Audience];
type CountKey = readonly ['notifications', 'unread-count'];

/** Cache keys of notification data (TanStack Query). */
const notificationQueryKeys: Readonly<{
  all: () => readonly ['notifications'];
  list: (audience: Audience) => ListKey;
  unreadCount: () => CountKey;
}> = {
  all: () => ['notifications'],
  list: (audience) => ['notifications', 'list', audience],
  unreadCount: () => ['notifications', 'unread-count'],
};

interface NotificationState {
  /** Guest only: read public notifications (localStorage). */
  readIds: readonly string[];
  /** Guest only: locally hidden ("deleted") public notifications. */
  hiddenIds: readonly string[];
  /** Ids of the last deletion, for "Cofnij"; null when there is nothing to undo. */
  lastRemoved: readonly string[] | null;
}

const unique = (ids: readonly string[]) => [...new Set(ids)];

/**
 * The notification bell (SPEC § 4.6). Server data in TanStack Query (the list
 * and, for a signed-in user, the unread counter); guests keep read/deleted
 * state in localStorage. Actions update the cache at once (optimistic) and
 * roll back when the request fails; the failure itself is shown by the
 * global error snackbar.
 */
export const NotificationStore = signalStore(
  { providedIn: 'root' },
  withState<NotificationState>(() => ({
    ...readGuestState(),
    lastRemoved: null,
  })),
  withProps(() => {
    const api = inject(NotificationApi);
    const auth = inject(AuthStore);
    const audience = computed<Audience | null>(() => {
      if (auth.status() === 'unknown') return null;
      return auth.isAuthenticated() ? 'user' : 'guest';
    });
    return {
      _api: api,
      _queryClient: inject(QueryClient),
      _audience: audience,
      _list: injectQuery(() => {
        const current = audience();
        return {
          queryKey: notificationQueryKeys.list(current ?? 'guest'),
          queryFn: () => (current === 'user' ? api.list() : api.listPublic()),
          enabled: current !== null,
        };
      }),
      _count: injectQuery(() => ({
        queryKey: notificationQueryKeys.unreadCount(),
        queryFn: () => api.unreadCount(),
        enabled: audience() === 'user',
      })),
    };
  }),
  withComputed(({ _audience, _list, _count, readIds, hiddenIds }) => {
    const isGuest = computed(() => _audience() !== 'user');
    const notifications = computed<readonly AppNotification[]>(() => {
      const items = _list.data() ?? [];
      if (!isGuest()) return items;
      const hidden = new Set(hiddenIds());
      const read = new Set(readIds());
      return items
        .filter((item) => !hidden.has(item.id))
        .map((item) => (read.has(item.id) ? { ...item, read: true } : item));
    });
    const unreadInList = computed(
      () => notifications().filter((item) => !item.read).length,
    );
    return {
      isGuest,
      notifications,
      isLoading: computed(() => _list.isPending() && _audience() !== null),
      /** Badge of the bell: the server counter for a user, the list for a guest. */
      unreadCount: computed(() =>
        isGuest() ? unreadInList() : (_count.data() ?? unreadInList()),
      ),
    };
  }),
  withMethods((store) => {
    const { _api, _queryClient } = store;
    const listKey = () => notificationQueryKeys.list('user');
    const countKey = notificationQueryKeys.unreadCount();

    /** Optimistic change of the user's list and counter, rolled back on failure. */
    async function optimistic(
      change: (items: AppNotification[]) => AppNotification[],
      request: () => Promise<void>,
    ): Promise<void> {
      const previousList =
        _queryClient.getQueryData<AppNotification[]>(listKey());
      const previousCount = _queryClient.getQueryData<number>(countKey);
      const before = previousList ?? [];
      const after = change(before);
      const unreadBefore = before.filter((item) => !item.read).length;
      const unreadAfter = after.filter((item) => !item.read).length;
      _queryClient.setQueryData(listKey(), after);
      if (previousCount !== undefined) {
        _queryClient.setQueryData(
          countKey,
          Math.max(0, previousCount - (unreadBefore - unreadAfter)),
        );
      }
      try {
        await request();
      } catch (error) {
        _queryClient.setQueryData(listKey(), previousList);
        _queryClient.setQueryData(countKey, previousCount);
        throw error;
      }
    }

    const markItemsRead =
      (ids: ReadonlySet<string>) => (items: AppNotification[]) =>
        items.map((item) =>
          ids.has(item.id) ? { ...item, read: true } : item,
        );

    const idsOf = (filter: NotificationFilter) =>
      store
        .notifications()
        .filter((item) => matchesFilter(item, filter))
        .map((item) => item.id);

    return {
      /** Fresh data when the dropdown opens. */
      refresh(): void {
        void _queryClient.invalidateQueries({
          queryKey: notificationQueryKeys.all(),
        });
      },

      /** Clicking a notification marks it as read. */
      async markRead(id: string): Promise<void> {
        const item = store.notifications().find((n) => n.id === id);
        if (!item || item.read) return;
        if (store.isGuest()) {
          patchState(store, { readIds: unique([...store.readIds(), id]) });
          return;
        }
        await optimistic(markItemsRead(new Set([id])), () => _api.markRead(id));
      },

      async markAllRead(filter: NotificationFilter): Promise<void> {
        const ids = idsOf(filter);
        if (store.isGuest()) {
          patchState(store, { readIds: unique([...store.readIds(), ...ids]) });
          return;
        }
        await optimistic(markItemsRead(new Set(ids)), () =>
          _api.markAllRead(filter),
        );
      },

      /** The trash button of one notification. */
      async remove(id: string): Promise<void> {
        if (store.isGuest()) {
          patchState(store, {
            hiddenIds: unique([...store.hiddenIds(), id]),
            lastRemoved: [id],
          });
          return;
        }
        await optimistic(
          (items) => items.filter((item) => item.id !== id),
          () => _api.remove(id),
        );
        patchState(store, { lastRemoved: [id] });
      },

      /** "Usuń wszystkie" in the current tab (after the confirmation). */
      async removeAll(filter: NotificationFilter): Promise<void> {
        const ids = idsOf(filter);
        if (store.isGuest()) {
          patchState(store, {
            hiddenIds: unique([...store.hiddenIds(), ...ids]),
            lastRemoved: ids,
          });
          return;
        }
        let deleted: string[] = ids;
        await optimistic(
          (items) => items.filter((item) => !matchesFilter(item, filter)),
          async () => {
            deleted = await _api.removeAll(filter);
          },
        );
        patchState(store, { lastRemoved: deleted });
      },

      /** "Cofnij": brings back what the last deletion removed. */
      async undoRemove(): Promise<void> {
        const ids = store.lastRemoved();
        if (!ids) return;
        patchState(store, { lastRemoved: null });
        if (store.isGuest()) {
          const restored = new Set(ids);
          patchState(store, {
            hiddenIds: store.hiddenIds().filter((id) => !restored.has(id)),
          });
          return;
        }
        try {
          await _api.restore(ids);
        } finally {
          await _queryClient.invalidateQueries({
            queryKey: notificationQueryKeys.all(),
          });
        }
      },

      /** The next action ends the "Cofnij" offer. */
      clearUndo(): void {
        patchState(store, { lastRemoved: null });
      },
    };
  }),
  withHooks({
    onInit(store) {
      effect(() => {
        storeGuestState({
          readIds: store.readIds(),
          hiddenIds: store.hiddenIds(),
        });
      });
    },
  }),
);

/** Instance type of the store (for parameters and fields). */
export type NotificationStore = InstanceType<typeof NotificationStore>;
