/**
 * All dot-separated paths to string leaves of a translation object, e.g. for
 * `{ nav: { start: 'Start' } }` it is `'nav.start'`. Use it with a JSON file:
 * `TranslationKey<typeof pl>`, so a typo in a key is a compile error.
 */
export type TranslationKey<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : T[K] extends Record<string, unknown>
      ? `${K}.${TranslationKey<T[K]>}`
      : never;
}[keyof T & string];

/** Translation file shape: nested objects with string leaves. */
export interface TranslationTree {
  [key: string]: string | TranslationTree;
}

/** A key of a view's translation file with its scope, e.g. `auth.login.title`. */
export type ScopedKey<S extends string, T> = `${S}.${TranslationKey<T>}`;
