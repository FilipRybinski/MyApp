import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { API_BASE_URL, apiUrl } from '@myapp/shared/util-config';
import { firstValueFrom } from 'rxjs';

import type { Identity, SignInRequest, SignUpRequest } from './models';
import { identitySchema, sessionSchema } from './schemas';

/**
 * HTTP client of the Identity service (through the Gateway). Returns promises
 * (TanStack Query works with them) and validates every response with Zod.
 */
@Service()
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** Signs in; the backend sets the HttpOnly `token` cookie. */
  async signIn(request: SignInRequest): Promise<Identity> {
    const body = await firstValueFrom(
      this.http.post<unknown>(this.url('Identity/SignIn'), request),
    );
    return identitySchema.parse(body);
  }

  /** Creates an account. Does not sign in; the backend sends a confirmation e-mail. */
  async signUp(request: SignUpRequest): Promise<Identity> {
    const body = await firstValueFrom(
      this.http.post<unknown>(this.url('Identity/SignUp'), request),
    );
    return identitySchema.parse(body);
  }

  /** The signed-in user, or null when there is no valid session. */
  async isAuthorized(): Promise<Identity | null> {
    const body = await firstValueFrom(
      this.http.get<unknown>(this.url('Identity/IsAuthorized')),
    );
    return sessionSchema.parse(body ?? null);
  }

  async logout(): Promise<void> {
    await firstValueFrom(this.http.get<unknown>(this.url('Identity/Logout')));
  }

  /** True for requests to this API (used by the credentials interceptor). */
  isApiRequest(url: string): boolean {
    return url.startsWith(this.url('Identity/'));
  }

  private url(path: string): string {
    return apiUrl(this.baseUrl, path);
  }
}
