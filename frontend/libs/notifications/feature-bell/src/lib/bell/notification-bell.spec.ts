import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  type AppNotification,
  NotificationStore,
} from '@myapp/notifications/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import { NotificationBell } from './notification-bell';

const item = (
  id: string,
  type: AppNotification['type'],
  read = false,
): AppNotification => ({
  id,
  type,
  audience: 'public',
  title: `Tytuł ${id}`,
  text: 'Treść',
  createdAt: new Date().toISOString(),
  read,
  sender: type === 'user' ? { id: 'u', name: 'Anna K.', initials: 'AK' } : null,
});

function fakeStore(guest: boolean) {
  const notifications = signal<AppNotification[]>([
    item('1', 'update'),
    item('2', 'user', true),
  ]);
  const lastRemoved = signal<string[] | null>(null);
  return {
    notifications,
    lastRemoved,
    isGuest: signal(guest),
    isLoading: signal(false),
    unreadCount: () => notifications().filter((n) => !n.read).length,
    refresh: vi.fn(),
    markRead: vi.fn(async () => undefined),
    markAllRead: vi.fn(async () => undefined),
    remove: vi.fn(async (id: string) => {
      notifications.update((list) => list.filter((n) => n.id !== id));
      lastRemoved.set([id]);
    }),
    removeAll: vi.fn(async () => {
      lastRemoved.set(notifications().map((n) => n.id));
      notifications.set([]);
    }),
    undoRemove: vi.fn(async () => lastRemoved.set(null)),
    clearUndo: vi.fn(() => lastRemoved.set(null)),
  };
}

async function setup(guest = true) {
  const store = fakeStore(guest);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideI18nTesting(),
      { provide: NotificationStore, useValue: store },
    ],
  });
  const fixture = TestBed.createComponent(NotificationBell);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const bell = () =>
    el.querySelector<HTMLButtonElement>('button[aria-haspopup]');
  const button = (text: string) =>
    [...el.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === text,
    );
  const openPanel = async () => {
    bell()?.click();
    await fixture.whenStable();
  };
  return { fixture, el, store, bell, button, openPanel };
}

describe('NotificationBell', () => {
  it('shows the unread counter in the label', async () => {
    const { bell } = await setup();
    expect(bell()?.getAttribute('aria-label')).toBe('Powiadomienia, nowe: 1');
    expect(bell()?.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens the panel, refreshes and lists notifications', async () => {
    const { el, bell, store, openPanel } = await setup();
    await openPanel();
    expect(bell()?.getAttribute('aria-expanded')).toBe('true');
    expect(store.refresh).toHaveBeenCalled();
    const dialog = el.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('Tytuł 1');
    expect(dialog?.textContent).toContain('Aktualizacja');
    expect(dialog?.textContent).toContain('AK');
    expect(dialog?.textContent).toContain('Zaloguj się');
  });

  it('filters by tab', async () => {
    const { el, fixture, openPanel } = await setup();
    await openPanel();
    el.querySelector<HTMLButtonElement>('[data-filter="messages"]')?.click();
    await fixture.whenStable();
    expect(el.textContent).not.toContain('Tytuł 1');
    expect(el.textContent).toContain('Tytuł 2');
  });

  it('marks a clicked notification as read', async () => {
    const { el, store, openPanel } = await setup();
    await openPanel();
    [...el.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')]
      .find((b) => b.textContent?.includes('Tytuł 1'))
      ?.click();
    expect(store.markRead).toHaveBeenCalledWith('1');
  });

  it('deletes one with undo', async () => {
    const { el, fixture, store, button, openPanel } = await setup();
    await openPanel();
    el.querySelector<HTMLButtonElement>(
      '[aria-label="Usuń: Tytuł 1"]',
    )?.click();
    await fixture.whenStable();
    expect(store.remove).toHaveBeenCalledWith('1');
    expect(el.textContent).toContain('Usunięto 1 powiadomienie.');
    button('Cofnij')?.click();
    expect(store.undoRemove).toHaveBeenCalled();
  });

  it('asks before deleting all', async () => {
    const { el, fixture, store, button, openPanel } = await setup(false);
    await openPanel();
    button('Usuń wszystkie')?.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('Usunąć wszystkie powiadomienia?');
    expect(store.removeAll).not.toHaveBeenCalled();
    button('Usuń')?.click();
    await fixture.whenStable();
    expect(store.removeAll).toHaveBeenCalledWith('all');
    expect(el.textContent).toContain('Usunięto 2 powiadomienia.');
    expect(el.textContent).toContain('Nie masz żadnych powiadomień.');
    expect(el.textContent).toContain('Zobacz wszystkie powiadomienia');
  });

  it('closes on Escape and on a click outside', async () => {
    const { fixture, bell, openPanel } = await setup();
    await openPanel();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(bell()?.getAttribute('aria-expanded')).toBe('false');

    await openPanel();
    document.body.click();
    await fixture.whenStable();
    expect(bell()?.getAttribute('aria-expanded')).toBe('false');
  });
});
