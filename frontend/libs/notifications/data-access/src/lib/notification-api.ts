import { HttpClient, type HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { API_BASE_URL, apiUrl, errorToast } from '@myapp/shared/util-config';
import { firstValueFrom } from 'rxjs';

import type { AppNotification, NotificationFilter } from './models';
import {
  deletedIdsSchema,
  notificationListSchema,
  notificationPageSchema,
  unreadCountSchema,
} from './schemas';

/** Size of the list in the dropdown (the backend allows at most 50). */
const PAGE_SIZE = 50;

/**
 * Loading the list happens in the background (app start, opening the bell):
 * the bell shows its own empty state instead of a snackbar. Actions the user
 * clicks (read, delete, undo) report failures in the snackbar (default).
 */
const BACKGROUND: HttpContext = errorToast('none');

/** HTTP client of the Notification service (through the Gateway), responses parsed with Zod. */
@Service()
export class NotificationApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** Public notifications (guests). */
  async listPublic(): Promise<AppNotification[]> {
    const body = await firstValueFrom(
      this.http.get<unknown>(this.url('Notification/public'), {
        context: BACKGROUND,
      }),
    );
    return notificationListSchema.parse(body);
  }

  /** Public and personal notifications of the signed-in user, newest first. */
  async list(): Promise<AppNotification[]> {
    const body = await firstValueFrom(
      this.http.get<unknown>(this.url('Notification'), {
        params: { filter: 'all', limit: PAGE_SIZE },
        context: BACKGROUND,
      }),
    );
    return notificationPageSchema.parse(body).items;
  }

  async unreadCount(): Promise<number> {
    const body = await firstValueFrom(
      this.http.get<unknown>(this.url('Notification/unread-count'), {
        context: BACKGROUND,
      }),
    );
    return unreadCountSchema.parse(body).count;
  }

  async markRead(id: string): Promise<void> {
    await firstValueFrom(
      this.http.post<unknown>(this.url(`Notification/${id}/read`), null),
    );
  }

  async markAllRead(filter: NotificationFilter): Promise<void> {
    await firstValueFrom(
      this.http.post<unknown>(this.url('Notification/read-all'), null, {
        params: { filter },
      }),
    );
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(
      this.http.delete<unknown>(this.url(`Notification/${id}`)),
    );
  }

  /** Deletes every notification of the tab; returns their ids for "Cofnij". */
  async removeAll(filter: NotificationFilter): Promise<string[]> {
    const body = await firstValueFrom(
      this.http.delete<unknown>(this.url('Notification'), {
        params: { filter },
      }),
    );
    return deletedIdsSchema.parse(body).deletedIds;
  }

  /** "Cofnij": brings back deleted notifications. */
  async restore(ids: readonly string[]): Promise<void> {
    await firstValueFrom(
      this.http.post<unknown>(this.url('Notification/restore'), { ids }),
    );
  }

  private url(path: string): string {
    return apiUrl(this.baseUrl, path);
  }
}
