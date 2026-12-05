import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';

import {
  apiErrorCode,
  ERROR_TOAST,
  errorToast,
  isUnexpectedError,
  toApiError,
} from './api-error';

const response = (status: number, error: unknown = null, headers = {}) =>
  new HttpErrorResponse({
    status,
    error,
    headers: new HttpHeaders(headers),
  });

describe('toApiError', () => {
  it.each([
    [response(0), 'network'],
    [response(500), 'server'],
    [response(503, { code: 'InternalClient', reason: 'x' }), 'server'],
    [response(401), 'unauthorized'],
    [response(403, { code: 'Forbidden' }), 'forbidden'],
    [response(404, { code: 'NOT_FOUND', reason: 'x' }), 'notFound'],
    [response(400, { code: 'VALIDATION_FAILED', reason: 'x' }), 'validation'],
    [response(400, { errors: { Email: ['bad'] } }), 'validation'],
    [response(400, { code: 'InvalidAccountLink' }), 'generic'],
  ])('maps %o to %s', (error, kind) => {
    expect(toApiError(error).kind).toBe(kind);
  });

  it('reads Retry-After of a 429', () => {
    const error = toApiError(
      response(429, { code: 'TOO_MANY_ATTEMPTS' }, { 'Retry-After': '42' }),
    );
    expect(error).toEqual({
      kind: 'tooManyRequests',
      status: 429,
      code: 'TOO_MANY_ATTEMPTS',
      retryAfter: 42,
      reason: null,
    });
    expect(
      toApiError(response(404, { code: 'NOT_FOUND', reason: 'Brak.' })).reason,
    ).toBe('Brak.');
    expect(toApiError(response(429)).retryAfter).toBeNull();
  });

  it('treats non-HTTP errors as generic', () => {
    expect(toApiError(new Error('boom')).kind).toBe('generic');
  });
});

describe('helpers', () => {
  it('reads the domain code', () => {
    expect(apiErrorCode(response(400, { code: 'EmailNotConfirmed' }))).toBe(
      'EmailNotConfirmed',
    );
    expect(apiErrorCode(response(400, 'text'))).toBeNull();
    expect(apiErrorCode('x')).toBeNull();
  });

  it('tells unexpected errors from ones a form explains', () => {
    expect(isUnexpectedError(response(0))).toBe(true);
    expect(isUnexpectedError(response(502))).toBe(true);
    expect(isUnexpectedError(response(429))).toBe(true);
    expect(isUnexpectedError(response(400))).toBe(false);
    expect(isUnexpectedError(response(403))).toBe(false);
  });

  it('builds the request context', () => {
    expect(errorToast('none').get(ERROR_TOAST)).toBe('none');
  });
});
