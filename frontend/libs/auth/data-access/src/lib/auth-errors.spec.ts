import { HttpErrorResponse } from '@angular/common/http';
import { isInvalidAccountLink, toAuthError } from './auth-errors';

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
          Name: ["'Name' must be between 3 and 15 characters."],
        },
      }),
    );
    expect(result).toEqual({
      code: null,
      fields: {
        email: 'emailTaken',
        name: 'invalid',
      },
    });
  });

  it('maps the new validation format (codes, camelCase fields)', () => {
    const result = toAuthError(
      badRequest({
        code: 'VALIDATION_FAILED',
        reason: 'Popraw zaznaczone pola.',
        errors: {
          email: [{ code: 'EMAIL_TAKEN', message: 'Zajęty.', params: {} }],
          password: [
            { code: 'PASSWORD_NEEDS_DIGIT', message: '…', params: {} },
          ],
          acceptTerms: [
            { code: 'TERMS_NOT_ACCEPTED', message: '…', params: {} },
          ],
        },
      }),
    );
    expect(result).toEqual({
      code: null,
      fields: {
        email: 'emailTaken',
        password: 'invalid',
        acceptTerms: 'invalid',
      },
    });
  });

  it('marks server and network errors as unexpected (shown in the snackbar)', () => {
    expect(toAuthError(new HttpErrorResponse({ status: 500 })).code).toBe(
      'unexpected',
    );
    expect(toAuthError(new HttpErrorResponse({ status: 0 })).code).toBe(
      'unexpected',
    );
    expect(toAuthError(new Error('boom')).code).toBe('generic');
    expect(toAuthError(badRequest({ code: 'Other' })).code).toBe('generic');
  });

  it('maps an unconfirmed e-mail', () => {
    const error = new HttpErrorResponse({
      status: 403,
      error: { code: 'EmailNotConfirmed', reason: 'x' },
    });
    expect(toAuthError(error).code).toBe('emailNotConfirmed');
  });

  it('recognises an invalid account link', () => {
    expect(
      isInvalidAccountLink(badRequest({ code: 'InvalidAccountLink' })),
    ).toBe(true);
    expect(isInvalidAccountLink(badRequest({ code: 'Other' }))).toBe(false);
    expect(isInvalidAccountLink(new Error('x'))).toBe(false);
  });
});
