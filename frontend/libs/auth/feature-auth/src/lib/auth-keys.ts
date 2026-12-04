import { scopedKeyGuard } from '@myapp/shared/util-i18n';
import type { ScopedKey } from '@myapp/shared/util-models';

import authPl from '../i18n/pl.json';

/** Translation scope of the auth views. */
export const AUTH_SCOPE = 'auth';
/** Keys of the auth translation file, with the scope (e.g. `auth.login.title`). */
export type AuthKey = ScopedKey<typeof AUTH_SCOPE, typeof authPl>;

/** Type guard for AuthKey, checked against the translation file. */
export const isAuthKey = scopedKeyGuard(AUTH_SCOPE, authPl);
