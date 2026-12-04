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
  username: string;
  name: string;
  surname: string;
  password: string;
}

export type AuthStatus = 'unknown' | 'authenticated' | 'anonymous';
