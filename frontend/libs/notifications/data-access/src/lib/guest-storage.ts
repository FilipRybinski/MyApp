/** localStorage keys of a guest's notification state (SPEC § 4.6). */
const READ_KEY = 'notifications.read';
const HIDDEN_KEY = 'notifications.hidden';

/** What a guest did with public notifications, kept on this device only. */
export interface GuestNotificationState {
  readIds: readonly string[];
  /** Deleting as a guest only hides the notification locally. */
  hiddenIds: readonly string[];
}

export function readGuestState(): GuestNotificationState {
  return { readIds: readIds(READ_KEY), hiddenIds: readIds(HIDDEN_KEY) };
}

export function storeGuestState(state: GuestNotificationState): void {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify(state.readIds));
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(state.hiddenIds));
  } catch {
    // Private mode etc.: the state is just not remembered.
  }
}

function readIds(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value)
      ? value.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}
