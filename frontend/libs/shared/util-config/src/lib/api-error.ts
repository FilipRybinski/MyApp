import {
  HttpContext,
  HttpContextToken,
  HttpErrorResponse,
} from '@angular/common/http';
import * as z from 'zod/mini';

/**
 * Which failed requests show the global error snackbar:
 * - `all` (default): every error,
 * - `unexpected`: only errors the screen cannot explain itself (network,
 *   5xx, 429); a form shows its 4xx errors under the fields,
 * - `none`: never (background requests, the screen handles everything).
 */
export type ErrorToastMode = 'all' | 'unexpected' | 'none';

export const ERROR_TOAST = new HttpContextToken<ErrorToastMode>(() => 'all');

/** HttpContext for a request: `http.post(url, body, { context: errorToast('none') })`. */
export function errorToast(mode: ErrorToastMode): HttpContext {
  return new HttpContext().set(ERROR_TOAST, mode);
}

/** Kind of failure, one message each in the snackbar. */
type ApiErrorKind =
  | 'network'
  | 'server'
  | 'tooManyRequests'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'validation'
  | 'generic';

export interface ApiError {
  kind: ApiErrorKind;
  status: number;
  /** Domain code of the backend (`{ code, reason }`), e.g. `InvalidAccountLink`. */
  code: string | null;
  /** Seconds from the Retry-After header (429). */
  retryAfter: number | null;
  /**
   * `reason` of the response: the backend localizes it by Accept-Language,
   * so it can be shown as is.
   */
  reason: string | null;
}

/** Domain error of every service: `{ code, reason }` (Shared ExceptionMiddleware). */
const domainErrorSchema = z.object({
  code: z.string(),
  reason: z.optional(z.string()),
});

/** ASP.NET validation: ProblemDetails `{ errors: { Field: [...] } }`. */
const problemDetailsSchema = z.object({
  errors: z.record(z.string(), z.unknown()),
});

/** Backend codes that mean "the data you sent is wrong". */
const VALIDATION_CODES: ReadonlySet<string> = new Set(['VALIDATION_FAILED']);

/** Backend codes that mean "a service behind the gateway failed". */
const SERVER_CODES: ReadonlySet<string> = new Set(['InternalClient', 'Error']);

/** The domain code of an error response, or null. */
export function apiErrorCode(error: unknown): string | null {
  if (!(error instanceof HttpErrorResponse)) return null;
  const parsed = domainErrorSchema.safeParse(error.error);
  return parsed.success ? parsed.data.code : null;
}

/** True when the failed request is a network error, 5xx or 429. */
export function isUnexpectedError(error: unknown): boolean {
  if (!(error instanceof HttpErrorResponse)) return true;
  return error.status === 0 || error.status >= 500 || error.status === 429;
}

/** Maps any failed HTTP call to a kind the UI has one message for. */
export function toApiError(error: unknown): ApiError {
  if (!(error instanceof HttpErrorResponse)) {
    return {
      kind: 'generic',
      status: 0,
      code: null,
      retryAfter: null,
      reason: null,
    };
  }
  const parsed = domainErrorSchema.safeParse(error.error);
  const code = parsed.success ? parsed.data.code : null;
  const reason = parsed.success ? (parsed.data.reason ?? null) : null;
  const base = { status: error.status, code, retryAfter: null, reason };
  if (error.status === 0) return { ...base, kind: 'network' };
  if (error.status === 429) {
    return {
      ...base,
      kind: 'tooManyRequests',
      retryAfter: parseRetryAfter(error.headers.get('Retry-After')),
    };
  }
  if (error.status >= 500 || (code !== null && SERVER_CODES.has(code))) {
    return { ...base, kind: 'server' };
  }
  if (error.status === 401) return { ...base, kind: 'unauthorized' };
  if (error.status === 403) return { ...base, kind: 'forbidden' };
  if (error.status === 404) return { ...base, kind: 'notFound' };
  if (
    (code !== null && VALIDATION_CODES.has(code)) ||
    problemDetailsSchema.safeParse(error.error).success
  ) {
    return { ...base, kind: 'validation' };
  }
  return { ...base, kind: 'generic' };
}

/** Retry-After in seconds (the backend sends whole seconds). */
function parseRetryAfter(value: string | null): number | null {
  if (value === null) return null;
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : null;
}
