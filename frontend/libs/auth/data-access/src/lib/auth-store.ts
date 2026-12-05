import { computed, inject } from '@angular/core';
import {
  signalStore,
  withComputed,
  withMethods,
  withProps,
} from '@ngrx/signals';
import { injectDispatch } from '@ngrx/signals/events';
import { featureFlagsQueryKey } from '@myapp/shared/data-access-feature-flags';
import { PreferencesStore } from '@myapp/shared/state';
import { injectQuery, QueryClient } from '@tanstack/angular-query';

import { AuthApi } from './auth-api';
import { authEvents } from './auth-events';
import { authQueryKeys, sessionQueryOptions } from './auth-queries';
import type {
  AuthStatus,
  Identity,
  ResetPasswordRequest,
  SignInRequest,
  SignUpRequest,
} from './models';

/**
 * Who is signed in (NgRx SignalStore). The session itself is the HttpOnly
 * cookie; the user comes from the cached IsAuthorized query (TanStack Query),
 * so it is asked for once, not on every navigation. login/logout update that
 * cache and dispatch global authEvents. Errors of login/register are rethrown
 * as HttpErrorResponse: map them with toAuthError().
 */
export const AuthStore = signalStore(
  { providedIn: 'root' },
  withProps(() => {
    const api = inject(AuthApi);
    return {
      _api: api,
      _queryClient: inject(QueryClient),
      _dispatch: injectDispatch(authEvents),
      _preferences: inject(PreferencesStore),
      _session: injectQuery(() => sessionQueryOptions(api)),
    };
  }),
  withComputed(({ _session }) => {
    const user = computed<Identity | null>(() => _session.data() ?? null);
    return {
      user,
      status: computed<AuthStatus>(() => {
        if (_session.isPending()) {
          return 'unknown';
        }
        return user() ? 'authenticated' : 'anonymous';
      }),
      isAuthenticated: computed(() => user() !== null),
    };
  }),
  withMethods(({ _api, _queryClient, _dispatch, _preferences }) => {
    const setSession = (identity: Identity | null) =>
      _queryClient.setQueryData(authQueryKeys.session(), identity);

    return {
      /** Makes sure the session is known (app start, guards). Never throws. */
      async restoreSession(): Promise<void> {
        try {
          // Cached session if known, else fetched once (was ensureQueryData).
          await _queryClient.query({
            ...sessionQueryOptions(_api),
            staleTime: 'static',
          });
        } catch {
          setSession(null);
        }
      },

      async login(request: SignInRequest): Promise<Identity> {
        const identity = await _api.signIn(request);
        setSession(identity);
        _dispatch.signedIn(identity);
        return identity;
      },

      /**
       * Creates the account; the user still has to sign in afterwards. The
       * e-mails come in the language picked in the top bar.
       */
      register(request: SignUpRequest): Promise<Identity> {
        return _api.signUp({ language: _preferences.language(), ...request });
      },

      /** Turns off notification e-mails (link from the e-mail); the masked address. */
      unsubscribe(token: string): Promise<string> {
        return _api.unsubscribe(token);
      },

      /** Confirms the e-mail address (link from the e-mail). Does not sign in. */
      confirmEmail(token: string): Promise<void> {
        return _api.confirmEmail(token);
      },

      /** Sends a new confirmation link; always succeeds for any address. */
      resendConfirmationEmail(email: string): Promise<void> {
        return _api.resendConfirmationEmail(email);
      },

      /** Sends a password reset link; always succeeds for any address. */
      forgotPassword(email: string): Promise<void> {
        return _api.forgotPassword(email);
      },

      /** Sets a new password from the e-mail link. Does not sign in. */
      resetPassword(request: ResetPasswordRequest): Promise<void> {
        return _api.resetPassword(request);
      },

      /**
       * Signs out. Local state and every cached response of the user are
       * cleared even when the request fails.
       */
      async logout(): Promise<void> {
        try {
          await _api.logout();
        } catch {
          // The cookie may already be gone; the user is signed out locally anyway.
        } finally {
          // Global data (session, feature flags) stays cached.
          const global = [authQueryKeys.all()[0], featureFlagsQueryKey()[0]];
          _queryClient.removeQueries({
            predicate: (query) =>
              !global.some((key) => key === query.queryKey[0]),
          });
          setSession(null);
          _dispatch.signedOut();
        }
      },
    };
  }),
);

/** Instance type of the store (for parameters and fields). */
export type AuthStore = InstanceType<typeof AuthStore>;
