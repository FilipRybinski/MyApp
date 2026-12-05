import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthStore } from '@myapp/auth/data-access';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';

import type { AppNotification } from './models';
import { NotificationStore } from './notification-store';

const item = (
  id: string,
  type: AppNotification['type'],
  read = false,
): AppNotification => ({
  id,
  type,
  audience: type === 'update' ? 'public' : 'user',
  label: 'x',
  title: `Tytuł ${id}`,
  text: 'Treść',
  createdAt: '2026-12-05T10:00:00Z',
  read,
  sender: null,
  link: null,
});

/** Lets TanStack Query start its fetches. */
const settle = () => new Promise((resolve) => setTimeout(resolve));

function setup(signedIn: boolean) {
  const status = signal<'authenticated' | 'anonymous'>(
    signedIn ? 'authenticated' : 'anonymous',
  );
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTanStackQuery(
        () =>
          new QueryClient({ defaultOptions: { queries: { retry: false } } }),
      ),
      {
        provide: AuthStore,
        useValue: {
          status,
          isAuthenticated: () => status() === 'authenticated',
        },
      },
    ],
  });
  const store = TestBed.inject(NotificationStore);
  const http = TestBed.inject(HttpTestingController);
  return { store, http };
}

describe('NotificationStore (guest)', () => {
  beforeEach(() => localStorage.clear());

  async function loaded() {
    const ctx = setup(false);
    TestBed.tick();
    await settle();
    ctx.http
      .expectOne('/Notification/public')
      .flush([item('1', 'update'), item('2', 'admin')]);
    await settle();
    return ctx;
  }

  it('loads public notifications and counts the unread ones', async () => {
    const { store } = await loaded();
    expect(store.notifications()).toHaveLength(2);
    expect(store.unreadCount()).toBe(2);
  });

  it('keeps read and deleted state on this device, with undo', async () => {
    const { store } = await loaded();
    await store.markRead('1');
    expect(store.unreadCount()).toBe(1);
    await store.remove('2');
    expect(store.notifications().map((n) => n.id)).toEqual(['1']);
    expect(store.lastRemoved()).toEqual(['2']);
    TestBed.tick();
    expect(
      JSON.parse(localStorage.getItem('notifications.read') ?? ''),
    ).toEqual(['1']);
    expect(
      JSON.parse(localStorage.getItem('notifications.hidden') ?? ''),
    ).toEqual(['2']);

    await store.undoRemove();
    expect(store.notifications()).toHaveLength(2);
    expect(store.lastRemoved()).toBeNull();
  });

  it('deletes and marks read only the current tab', async () => {
    const { store } = await loaded();
    await store.markAllRead('updates');
    expect(store.notifications().find((n) => n.id === '2')?.read).toBe(false);
    await store.removeAll('messages');
    expect(store.notifications().map((n) => n.id)).toEqual(['1']);
  });
});

describe('NotificationStore (signed in)', () => {
  beforeEach(() => localStorage.clear());

  async function loaded() {
    const ctx = setup(true);
    TestBed.tick();
    await settle();
    ctx.http
      .expectOne((req) => req.url === '/Notification')
      .flush({
        items: [item('1', 'user'), item('2', 'update')],
        nextCursor: null,
      });
    ctx.http.expectOne('/Notification/unread-count').flush({ count: 7 });
    await settle();
    return ctx;
  }

  it('shows the server counter', async () => {
    const { store } = await loaded();
    expect(store.unreadCount()).toBe(7);
  });

  it('marks read on the server and updates the counter at once', async () => {
    const { store, http } = await loaded();
    const done = store.markRead('1');
    expect(store.unreadCount()).toBe(6);
    const req = http.expectOne('/Notification/1/read');
    expect(req.request.method).toBe('POST');
    req.flush(null, { status: 204, statusText: 'No Content' });
    await done;
  });

  it('rolls back when the server fails', async () => {
    const { store, http } = await loaded();
    const done = store.remove('1');
    expect(store.notifications()).toHaveLength(1);
    http
      .expectOne('/Notification/1')
      .flush(null, { status: 500, statusText: 'Error' });
    await expect(done).rejects.toMatchObject({ status: 500 });
    expect(store.notifications()).toHaveLength(2);
    expect(store.unreadCount()).toBe(7);
    expect(store.lastRemoved()).toBeNull();
  });

  it('deletes all of a tab and restores them with undo', async () => {
    const { store, http } = await loaded();
    const done = store.removeAll('messages');
    const req = http.expectOne(
      (r) => r.url === '/Notification' && r.method === 'DELETE',
    );
    expect(req.request.params.get('filter')).toBe('messages');
    req.flush({ deletedIds: ['1'] });
    await done;
    expect(store.lastRemoved()).toEqual(['1']);

    const undo = store.undoRemove();
    const restore = http.expectOne('/Notification/restore');
    expect(restore.request.body).toEqual({ ids: ['1'] });
    restore.flush({ restoredIds: ['1'] });
    await settle();
    // Refetch after the restore.
    http
      .match(() => true)
      .forEach((r) =>
        r.flush(
          r.request.url.endsWith('unread-count')
            ? { count: 7 }
            : { items: [], nextCursor: null },
        ),
      );
    await undo;
  });
});
