import type * as z from 'zod/mini';

import type { notificationSchema } from './schemas';

/** One notification of the bell (SPEC § 4.6). */
export type AppNotification = z.infer<typeof notificationSchema>;

/** Tabs of the panel: Wszystkie / Aktualizacje / Wiadomości (backend `filter`). */
export type NotificationFilter = 'all' | 'updates' | 'messages';

export const NOTIFICATION_FILTERS: readonly NotificationFilter[] = [
  'all',
  'updates',
  'messages',
];

/** True when the notification belongs to the tab. */
export function matchesFilter(
  notification: AppNotification,
  filter: NotificationFilter,
): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'updates':
      return notification.type === 'update';
    case 'messages':
      return notification.type !== 'update';
  }
}
