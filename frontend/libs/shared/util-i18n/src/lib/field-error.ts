/** What fieldErrorKey needs from a Signal Forms field state. */
export interface FieldErrorSource {
  touched(): boolean;
  errors(): readonly { readonly message?: string }[];
}

/**
 * Translation key of the first error of a field, once the user touched it (or
 * tried to submit). Validators put translation keys into `message`; an error
 * without a known key shows `fallback`.
 */
export function fieldErrorKey<K extends string>(
  field: FieldErrorSource,
  isKey: (value: string) => value is K,
  fallback: K,
): K | null {
  if (!field.touched()) {
    return null;
  }
  const [error] = field.errors();
  if (!error) {
    return null;
  }
  return error.message !== undefined && isKey(error.message)
    ? error.message
    : fallback;
}
