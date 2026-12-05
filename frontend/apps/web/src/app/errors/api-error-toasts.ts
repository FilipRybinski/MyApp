import type { HttpInterceptorFn } from '@angular/common/http';
import { DOCUMENT } from '@angular/common';
import { inject, Service } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { SnackbarStore, type SnackbarVariant } from '@myapp/shared/state';
import {
  type ApiError,
  ERROR_TOAST,
  isUnexpectedError,
  toApiError,
} from '@myapp/shared/util-config';
import type { CommonKey } from '@myapp/shared/util-i18n';
import { catchError, throwError } from 'rxjs';

/** What the snackbar says for one kind of failure (SPEC § 4.10). */
interface ErrorMessage {
  variant: SnackbarVariant;
  title: CommonKey;
  text: CommonKey;
  /** Show the backend's localized `reason` instead of `text` when there is one. */
  useReason: boolean;
}

const message = (
  variant: SnackbarVariant,
  name:
    | 'offline'
    | 'network'
    | 'server'
    | 'tooManyRequests'
    | 'tooManyRequestsLater'
    | 'unauthorized'
    | 'forbidden'
    | 'notFound'
    | 'validation'
    | 'generic',
  useReason = false,
): ErrorMessage => ({
  variant,
  title: `apiErrors.${name}.title`,
  text: `apiErrors.${name}.text`,
  useReason,
});

/** The one table of error texts: failure → variant and message. */
function messageFor(error: ApiError, online: boolean): ErrorMessage {
  switch (error.kind) {
    case 'network':
      return online
        ? message('error', 'network')
        : message('warning', 'offline');
    case 'server':
      return message('error', 'server');
    case 'tooManyRequests':
      return error.retryAfter === null
        ? message('warning', 'tooManyRequestsLater', true)
        : message('warning', 'tooManyRequests');
    case 'unauthorized':
      return message('warning', 'unauthorized');
    case 'forbidden':
      return message('error', 'forbidden');
    case 'notFound':
      return message('error', 'notFound', true);
    case 'validation':
      return message('error', 'validation', true);
    case 'generic':
      return message('error', 'generic', true);
  }
}

/**
 * Turns backend errors into snackbars: errors stay until closed, warnings
 * (offline, expired session, limits) go after 8 s. The backend localizes
 * `reason` by Accept-Language, so it is shown as is where it says more.
 */
@Service()
class ApiErrorToasts {
  private readonly snackbar = inject(SnackbarStore);
  private readonly transloco = inject(TranslocoService);
  private readonly navigator = inject(DOCUMENT).defaultView?.navigator;

  show(error: ApiError): void {
    const online = this.navigator?.onLine ?? true;
    const { variant, title, text, useReason } = messageFor(error, online);
    const params = { seconds: error.retryAfter };
    const body =
      useReason && error.reason
        ? error.reason
        : this.transloco.translate(text, params);
    this.snackbar[variant](this.transloco.translate(title, params), body);
  }
}

/**
 * Every failed request goes through here: unless the request opted out with
 * `errorToast('none' | 'unexpected')` (HttpContext), the error is shown in a
 * snackbar. The error is rethrown either way, so the caller still handles it.
 */
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const toasts = inject(ApiErrorToasts);
  return next(req).pipe(
    catchError((error: unknown) => {
      const mode = req.context.get(ERROR_TOAST);
      if (
        mode === 'all' ||
        (mode === 'unexpected' && isUnexpectedError(error))
      ) {
        toasts.show(toApiError(error));
      }
      return throwError(() => error);
    }),
  );
};
