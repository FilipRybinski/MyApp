import { HttpClient, type HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { API_BASE_URL, apiUrl, errorToast } from '@myapp/shared/util-config';
import type { UserPreferences } from '@myapp/shared/util-models';
import { firstValueFrom } from 'rxjs';

import type {
  Identity,
  ResetPasswordRequest,
  SignInRequest,
  SignUpRequest,
  UpdatePreferencesRequest,
} from './models';
import {
  identitySchema,
  preferencesSchema,
  sessionSchema,
  unsubscribeSchema,
} from './schemas';

/**
 * Forms show their 4xx errors (wrong password, taken e-mail, expired link)
 * themselves; the global snackbar only covers network and server errors.
 */
const FORM_ERRORS: HttpContext = errorToast('unexpected');
/** Background requests: a failure just means "signed out". */
const SILENT: HttpContext = errorToast('none');

/**
 * HTTP client of the Identity service (through the Gateway). Returns promises
 * (TanStack Query works with them) and validates every response with Zod.
 * Contract: SPEC § 4.7.1.
 */
@Service()
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** Signs in; the backend sets the HttpOnly `token` cookie. 403 EmailNotConfirmed for new accounts. */
  async signIn(request: SignInRequest): Promise<Identity> {
    const body = await firstValueFrom(
      this.http.post<unknown>(this.url('Identity/SignIn'), request, {
        context: FORM_ERRORS,
      }),
    );
    return identitySchema.parse(body);
  }

  /** Creates an account. Does not sign in; the backend sends a confirmation e-mail. */
  async signUp(request: SignUpRequest): Promise<Identity> {
    const body = await firstValueFrom(
      this.http.post<unknown>(this.url('Identity/SignUp'), request, {
        context: FORM_ERRORS,
      }),
    );
    return identitySchema.parse(body);
  }

  /**
   * Saves changed preferences and returns all of them. Silent: the caller
   * rolls back and shows its own "Nie udało się zapisać".
   */
  async updatePreferences(
    request: UpdatePreferencesRequest,
  ): Promise<UserPreferences> {
    const body = await firstValueFrom(
      this.http.post<unknown>(this.url('Identity/UpdatePreferences'), request, {
        context: SILENT,
      }),
    );
    return preferencesSchema.parse(body);
  }

  /**
   * Turns off notification e-mails from the e-mail link (no sign-in needed;
   * repeating it succeeds too). 400 InvalidAccountLink has its own screen.
   */
  async unsubscribe(token: string): Promise<string> {
    const body = await firstValueFrom(
      this.http.post<unknown>(
        this.url('Identity/Unsubscribe'),
        { token },
        { context: FORM_ERRORS },
      ),
    );
    return unsubscribeSchema.parse(body).maskedEmail;
  }

  /** The signed-in user, or null when there is no valid session. */
  async isAuthorized(): Promise<Identity | null> {
    const body = await firstValueFrom(
      this.http.get<unknown>(this.url('Identity/IsAuthorized'), {
        context: SILENT,
      }),
    );
    return sessionSchema.parse(body ?? null);
  }

  async logout(): Promise<void> {
    await firstValueFrom(
      this.http.get<unknown>(this.url('Identity/Logout'), { context: SILENT }),
    );
  }

  /** Confirms the address from the e-mail link. 400 InvalidAccountLink when expired or used. */
  async confirmEmail(token: string): Promise<void> {
    await firstValueFrom(
      this.http.post<unknown>(
        this.url('Identity/ConfirmEmail'),
        { token },
        { context: FORM_ERRORS },
      ),
    );
  }

  /** New confirmation link. Always 204 (does not reveal whether the account exists). */
  async resendConfirmationEmail(email: string): Promise<void> {
    await firstValueFrom(
      this.http.post<unknown>(this.url('Identity/ResendConfirmationEmail'), {
        email,
      }),
    );
  }

  /** Password reset link. Always 204 (does not reveal whether the account exists). */
  async forgotPassword(email: string): Promise<void> {
    await firstValueFrom(
      this.http.post<unknown>(this.url('Identity/ForgotPassword'), { email }),
    );
  }

  /** Sets a new password from the e-mail link. 400 InvalidAccountLink when expired or used. */
  async resetPassword(request: ResetPasswordRequest): Promise<void> {
    await firstValueFrom(
      this.http.post<unknown>(this.url('Identity/ResetPassword'), request, {
        context: FORM_ERRORS,
      }),
    );
  }

  /**
   * True for requests to the backend (the Gateway: Identity, Notification...),
   * which need the session cookie. Used by the credentials interceptor.
   */
  isApiRequest(url: string): boolean {
    if (this.baseUrl) return url.startsWith(this.url(''));
    // Same origin: relative URLs of the gateway services.
    return /^\/(Identity|Notification|FeatureFlags)\//.test(url);
  }

  private url(path: string): string {
    return apiUrl(this.baseUrl, path);
  }
}
