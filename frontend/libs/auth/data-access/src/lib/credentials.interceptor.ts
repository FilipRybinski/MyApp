import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthApi } from './auth-api';

/** Sends the session cookie with every request to the Identity API. */
export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  if (inject(AuthApi).isApiRequest(req.url)) {
    return next(req.clone({ withCredentials: true }));
  }
  return next(req);
};
