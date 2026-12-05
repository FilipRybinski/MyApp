import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorCode, isUnexpectedError } from '@myapp/shared/util-config';

import { domainErrorSchema, validationErrorSchema } from './schemas';

/** Form fields the backend can report a validation error for. */
export type AuthField =
  'email' | 'name' | 'surname' | 'password' | 'acceptTerms';

/**
 * Error of the whole form (shown above the submit button).
 * `unexpected`: network / server error, already shown in the global snackbar.
 */
type AuthErrorCode =
  'invalidCredentials' | 'emailNotConfirmed' | 'unexpected' | 'generic';

/** Error of one field: taken e-mail, or a value the backend rejected. */
export type AuthFieldErrorCode = 'emailTaken' | 'invalid';

/**
 * An API error as codes; the UI turns them into translated messages.
 * `code` is null when the errors belong to single fields only.
 */
export interface AuthError {
  code: AuthErrorCode | null;
  fields: Partial<Record<AuthField, AuthFieldErrorCode>>;
}

/** Old backend: English messages. */
const KNOWN_MESSAGES: Readonly<Record<string, AuthFieldErrorCode>> = {
  'this email is already in use': 'emailTaken',
};

/** New backend: field error codes. */
const KNOWN_CODES: Readonly<Record<string, AuthFieldErrorCode>> = {
  EMAIL_TAKEN: 'emailTaken',
};

export const AUTH_FIELDS: readonly AuthField[] = [
  'email',
  'name',
  'surname',
  'password',
  'acceptTerms',
];

/**
 * Maps an Identity API error to codes:
 * - 400 `{ code, reason }` (domain error, e.g. InvalidCredentials),
 * - 400 ProblemDetails `{ errors: { Email: [...] } }` (validation),
 * - 403 `EmailNotConfirmed` (sign-in before confirming the address),
 * - network / 5xx / 429 to `unexpected` (the snackbar shows them),
 * - any other error to `generic`.
 */
export function toAuthError(error: unknown): AuthError {
  const generic: AuthError = { code: 'generic', fields: {} };
  if (!(error instanceof HttpErrorResponse)) {
    return generic;
  }
  if (isUnexpectedError(error)) {
    return { code: 'unexpected', fields: {} };
  }
  if (error.status === 403 && apiErrorCode(error) === 'EmailNotConfirmed') {
    return { code: 'emailNotConfirmed', fields: {} };
  }
  if (error.status !== 400) {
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
      // `Email` (old ProblemDetails) or `email` / `acceptTerms` (new contract).
      const field = AUTH_FIELDS.find(
        (f) => f.toLowerCase() === key.toLowerCase(),
      );
      const first = Array.isArray(value) ? value[0] : value;
      if (field && first !== undefined) {
        fields[field] =
          (typeof first === 'string'
            ? knownCode(first)
            : KNOWN_CODES[first.code]) ?? 'invalid';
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

/** 400 InvalidAccountLink: the e-mail link is wrong, expired or already used. */
export function isInvalidAccountLink(error: unknown): boolean {
  return (
    error instanceof HttpErrorResponse &&
    error.status === 400 &&
    apiErrorCode(error) === 'InvalidAccountLink'
  );
}
