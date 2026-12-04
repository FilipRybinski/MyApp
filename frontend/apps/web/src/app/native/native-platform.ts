import { type Provider } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { API_BASE_URL } from '@myapp/shared/util-config';

/**
 * Gateway URL for the native apps, set at build time by the `mobile`
 * configuration of web:build (`define`). Undefined in web builds and tests.
 */
declare const NG_NATIVE_API_BASE_URL: string | undefined;

/** True inside the Capacitor Android/iOS shell, false in a browser. */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Backend URL: same origin in the browser (the dev server proxies /Identity),
 * the absolute Gateway URL in the native apps, whose origin is
 * capacitor://localhost or https://localhost.
 */
export function resolveApiBaseUrl(
  native: boolean,
  nativeBaseUrl: string | undefined,
): string {
  return native ? (nativeBaseUrl ?? '') : '';
}

export function provideNativeApiBaseUrl(): Provider {
  return {
    provide: API_BASE_URL,
    useFactory: () =>
      resolveApiBaseUrl(
        isNativeApp(),
        typeof NG_NATIVE_API_BASE_URL === 'undefined'
          ? undefined
          : NG_NATIVE_API_BASE_URL,
      ),
  };
}
