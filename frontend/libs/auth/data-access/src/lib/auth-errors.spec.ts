import { HttpErrorResponse } from '@angular/common/http';
import { toAuthError } from './auth-errors';

const badRequest = (error: unknown) =>
  new HttpErrorResponse({ status: 400, error });

describe('toAuthError', () => {
  it('maps invalid credentials', () => {
    const result = toAuthError(
      badRequest({ code: 'InvalidCredentials', reason: 'Invalid Credentials' }),
    );
    expect(result).toEqual({ code: 'invalidCredentials', fields: {} });
  });

  it('maps validation errors to field codes', () => {
    const result = toAuthError(
      badRequest({
        errors: {
          Email: ['This email is already in use'],
          Username: ['This username is already in use'],
          Name: ["'Name' must be between 3 and 15 characters."],
        },
      }),
    );
    expect(result).toEqual({
      code: null,
      fields: {
        email: 'emailTaken',
        username: 'usernameTaken',
        name: 'invalid',
      },
    });
  });

  it('falls back to generic for server and network errors', () => {
    expect(toAuthError(new HttpErrorResponse({ status: 500 })).code).toBe(
      'generic',
    );
    expect(toAuthError(new HttpErrorResponse({ status: 0 })).code).toBe(
      'generic',
    );
    expect(toAuthError(new Error('boom')).code).toBe('generic');
    expect(toAuthError(badRequest({ code: 'Other' })).code).toBe('generic');
  });
});
