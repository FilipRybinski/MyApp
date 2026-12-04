import type { ScopedKey, TranslationTree } from '@myapp/shared/util-models';

/** All dot-paths of string leaves, e.g. `['nav.start', 'nav.cv']`. */
export function translationPaths(tree: TranslationTree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [`${prefix}${key}`]
      : translationPaths(value, `${prefix}${key}.`),
  );
}

/**
 * Type guard for keys of a view's translation file (with its scope prefix),
 * checked against the file itself. Turns a plain string (e.g. a validation
 * message) into a typed key.
 */
export function scopedKeyGuard<S extends string, T extends TranslationTree>(
  scope: S,
  tree: T,
): (value: string) => value is ScopedKey<S, T> {
  const keys: ReadonlySet<string> = new Set(
    translationPaths(tree, `${scope}.`),
  );
  return (value: string): value is ScopedKey<S, T> => keys.has(value);
}
