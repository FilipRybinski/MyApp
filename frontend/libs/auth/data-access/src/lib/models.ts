import type { Language, UserPreferences } from '@myapp/shared/util-models';
import type * as z from 'zod/mini';

import type { identitySchema } from './schemas';

/** IdentityDto from the Identity service. */
export type Identity = z.infer<typeof identitySchema>;

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  email: string;
  name: string;
  surname: string;
  password: string;
  /** Terms and privacy policy accepted (TERMS_NOT_ACCEPTED otherwise). */
  acceptTerms: boolean;
  /** Language of the e-mails (the one picked in the top bar). */
  language?: Language;
}

/** UpdatePreferences changes only the fields that are sent. */
export type UpdatePreferencesRequest = Partial<UserPreferences>;

export type AuthStatus = 'unknown' | 'authenticated' | 'anonymous';

export interface ResetPasswordRequest {
  token: string;
  password: string;
}
