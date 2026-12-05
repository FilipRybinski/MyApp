import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

/**
 * Sends the active UI language (`pl` | `en`) as `Accept-Language`, so the
 * backend answers with error `reason`s, validation messages and notification
 * labels in that language. A header set by the caller wins.
 */
export const acceptLanguageInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.headers.has('Accept-Language')) return next(req);
  const language = inject(TranslocoService).getActiveLang();
  return next(req.clone({ setHeaders: { 'Accept-Language': language } }));
};
