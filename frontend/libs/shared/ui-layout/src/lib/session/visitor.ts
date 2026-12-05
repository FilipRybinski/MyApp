import { InjectionToken, type Signal, signal } from '@angular/core';
import type { CommonKey } from '@myapp/shared/util-i18n';
import { APP_PATHS, type NavLink } from '@myapp/shared/util-models';

/** Who looks at a public page, as far as the shared layouts care. */
export interface Visitor {
  /** Signed in: guest options (login, register) are hidden. */
  signedIn: boolean;
  /** Signed in and the panel is on (flag `dashboard`): "Dashboard" button, no landing page links. */
  hasPanel: boolean;
}

const GUEST: Visitor = { signedIn: false, hasPanel: false };

/**
 * The visitor of the public layouts (navbar, footer), which cannot import
 * the auth domain or the feature flags. The app provides it from AuthStore
 * and FeatureFlags. Default: a guest.
 */
export const VISITOR = new InjectionToken<Signal<Visitor>>('VISITOR', {
  providedIn: 'root',
  factory: () => signal(GUEST),
});

/** The single action a signed-in user sees instead of login / register. */
export const DASHBOARD_ACTION: NavLink<CommonKey> = {
  labelKey: 'nav.dashboard',
  link: APP_PATHS.dashboard,
};

/**
 * Links a visitor can follow. With a panel the landing page (and its
 * sections) redirects to the dashboard, so links to it are left out.
 */
export function visibleLinks(
  links: readonly NavLink<CommonKey>[],
  visitor: Visitor,
): readonly NavLink<CommonKey>[] {
  return visitor.hasPanel
    ? links.filter((link) => link.link !== APP_PATHS.home)
    : links;
}
