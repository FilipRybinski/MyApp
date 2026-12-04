import { HttpErrorResponse } from '@angular/common/http';

import { domainErrorSchema, validationErrorSchema } from './schemas';

/** Form fields the backend can report a validation error for. */
export type AuthField = 'email' | 'username' | 'name' | 'surname' | 'password';

/** Error of the whole form (shown above the submit button). */
type AuthErrorCode = 'invalidCredentials' | 'generic';

/** Error of one field: taken e-mail/username, or a value the backend rejected. */
export type AuthFieldErrorCode = 'emailTaken' | 'usernameTaken' | 'invalid';

/**
 * An API error as codes; the UI turns them into translated messages.
 * `code` is null when the errors belong to single fields only.
 */
export interface AuthError {
  code: AuthErrorCode | null;
  fields: Partial<Record<AuthField, AuthFieldErrorCode>>;
}

const KNOWN_MESSAGES: Readonly<Record<string, AuthFieldErrorCode>> = {
  'this email is already in use': 'emailTaken',
  'this username is already in use': 'usernameTaken',
};

export const AUTH_FIELDS: readonly AuthField[] = [
  'email',
  'username',
  'name',
  'surname',
  'password',
];

/**
 * Maps an Identity API error to codes:
 * - 400 `{ code, reason }` (domain error, e.g. InvalidCredentials),
 * - 400 ProblemDetails `{ errors: { Email: [...] } }` (validation),
 * - anything else (500, network) to `generic`.
 */
export function toAuthError(error: unknown): AuthError {
  const generic: AuthError = { code: 'generic', fields: {} };
  if (!(error instanceof HttpErrorResponse) || error.status !== 400) {
    return generic;
  }
  const domain = domainErrorSchema.safeParse(error.error);
  if (domain.success && domain.data.code === 'InvalidCredentials') {
    return { code: 'invalidCredentials', fields: {} };
  }

  const validation = validationErrorSchema.safeParse(error.error);
  if (validation.success) {
    const fields: AuthError['fields'] = {};
    for (const [key, value] of Object.entries(validation.data.errors)) {
      const field = AUTH_FIELDS.find((f) => f === key.toLowerCase());
      const message = Array.isArray(value) ? value[0] : value;
      if (field && typeof message === 'string') {
        fields[field] = knownCode(message) ?? 'invalid';
      }
    }
    if (Object.keys(fields).length > 0) {
      return { code: null, fields };
    }
  }

  return generic;
}

function knownCode(message: string): AuthFieldErrorCode | undefined {
  return KNOWN_MESSAGES[message.trim().replace(/\.$/, '').toLowerCase()];
}
