import { InjectionToken } from '@angular/core';

/**
 * Base URL of the backend (the Gateway). Empty string means same origin:
 * in development the dev server proxies /Identity to the Gateway
 * (apps/web/proxy.conf.json), so cookies work without CORS.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '',
});

/** Joins the base URL and a path without doubling or dropping the slash. */
export function apiUrl(base: string, path: string): string {
  const trimmedBase = base.replace(/\/+$/, '');
  const trimmedPath = path.replace(/^\/+/, '');
  return `${trimmedBase}/${trimmedPath}`;
}
