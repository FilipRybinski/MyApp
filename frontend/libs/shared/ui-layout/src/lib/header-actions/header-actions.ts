import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  computed,
  inject,
  InjectionToken,
  Service,
  signal,
  type Type,
} from '@angular/core';

/**
 * Buttons at the end of every top bar (public navbar, auth pages, panel),
 * e.g. the notification bell. The app provides them, so shared layouts do
 * not depend on the domains that implement them:
 * `{ provide: HEADER_ACTIONS, useValue: [NotificationBell] }`.
 */
export const HEADER_ACTIONS = new InjectionToken<readonly Type<unknown>[]>(
  'HEADER_ACTIONS',
  { providedIn: 'root', factory: () => [] },
);

/** Renders the HEADER_ACTIONS components in order. */
@Component({
  selector: 'app-header-actions',
  imports: [NgComponentOutlet],
  template: `
    @for (action of actions; track $index) {
      <ng-container *ngComponentOutlet="action" />
    }
  `,
  host: { class: 'flex items-center gap-2.5' },
})
export class HeaderActions {
  protected readonly actions = inject(HEADER_ACTIONS);
}

/**
 * Which top-bar dropdown is open (bell, gear...). One at a time: opening one
 * closes the other.
 */
@Service()
export class HeaderMenus {
  private readonly openId = signal<string | null>(null);

  isOpen(id: string) {
    return computed(() => this.openId() === id);
  }

  toggle(id: string): void {
    this.openId.update((open) => (open === id ? null : id));
  }

  close(id: string): void {
    if (this.openId() === id) this.openId.set(null);
  }
}
