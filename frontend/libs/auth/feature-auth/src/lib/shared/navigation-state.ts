/**
 * E-mail passed between auth pages in the router's navigation state
 * (`router.navigate(path, { state: { email } })`), so it never lands in the URL.
 */
export function emailFromState(state: unknown): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'email' in state &&
    typeof state.email === 'string'
  ) {
    return state.email;
  }
  return '';
}
