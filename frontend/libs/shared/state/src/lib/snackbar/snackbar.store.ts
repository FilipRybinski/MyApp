import { computed, DestroyRef, inject, Service, signal } from '@angular/core';

/** Variant of a snackbar (SPEC § 4.10). */
export type SnackbarVariant = 'success' | 'error' | 'info' | 'warning';

export interface SnackbarMessage {
  id: number;
  variant: SnackbarVariant;
  /** Translated texts (title in bold, text under it). */
  title: string;
  text: string;
  /** Auto-dismiss after this many ms; null: stays until closed (errors). */
  duration: number | null;
}

/** How long each variant stays (ms); errors stay until the user closes them. */
const SNACKBAR_DURATIONS: Readonly<Record<SnackbarVariant, number | null>> = {
  success: 5000,
  info: 5000,
  warning: 8000,
  error: null,
};

/**
 * Snackbars with the result of backend actions (SPEC § 4.10): a queue of at
 * most one message per variant (4 at once); a new one of the same variant
 * replaces the old one. No action buttons, only closing. Errors come from
 * the HTTP error interceptor, successes from the action itself.
 */
@Service()
export class SnackbarStore {
  private readonly items = signal<readonly SnackbarMessage[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 1;

  /** Oldest first. */
  readonly messages = computed(() => this.items());

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.timers.forEach((timer) => clearTimeout(timer));
    });
  }

  success(title: string, text = ''): number {
    return this.show('success', title, text);
  }

  error(title: string, text = ''): number {
    return this.show('error', title, text);
  }

  info(title: string, text = ''): number {
    return this.show('info', title, text);
  }

  warning(title: string, text = ''): number {
    return this.show('warning', title, text);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) clearTimeout(timer);
    this.timers.delete(id);
    this.items.update((items) => items.filter((item) => item.id !== id));
  }

  private show(variant: SnackbarVariant, title: string, text: string): number {
    const same = this.items().find((item) => item.variant === variant);
    if (same) this.dismiss(same.id);
    const message: SnackbarMessage = {
      id: this.nextId++,
      variant,
      title,
      text,
      duration: SNACKBAR_DURATIONS[variant],
    };
    this.items.update((items) => [...items, message]);
    if (message.duration !== null) {
      this.timers.set(
        message.id,
        setTimeout(() => this.dismiss(message.id), message.duration),
      );
    }
    return message.id;
  }
}
