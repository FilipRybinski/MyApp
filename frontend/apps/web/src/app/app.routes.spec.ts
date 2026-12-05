import type { Route, Routes } from '@angular/router';

import { appRoutes } from './app.routes';

/** Children of a route, the lazy ones loaded. */
async function childrenOf(route: Route): Promise<Routes> {
  if (route.children) {
    return route.children;
  }
  if (!route.loadChildren) {
    return [];
  }
  const loaded = await route.loadChildren();
  return Array.isArray(loaded) ? loaded : [];
}

/** Paths of routes that render something with no guard on them or a parent. */
async function unguarded(routes: Routes, guarded: boolean): Promise<string[]> {
  const found: string[] = [];
  for (const route of routes) {
    if (route.redirectTo !== undefined) {
      continue;
    }
    const isGuarded = guarded || (route.canMatch?.length ?? 0) > 0;
    const renders = route.component ?? route.loadComponent;
    if (renders && !isGuarded) {
      found.push(route.path ?? '(matcher)');
    }
    found.push(...(await unguarded(await childrenOf(route), isGuarded)));
  }
  return found;
}

describe('appRoutes', () => {
  it('declares who may open every route (publicGuard, guestGuard, authGuard, featureGuard)', async () => {
    expect(await unguarded(appRoutes, false)).toEqual([]);
  });
});
