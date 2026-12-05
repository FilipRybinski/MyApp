import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { injectDispatch } from '@ngrx/signals/events';
import {
  preferencesEvents,
  PreferencesStore,
  SnackbarStore,
} from '@myapp/shared/state';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';

import { AuthStore } from './auth-store';
import type { Identity } from './models';
import { PreferencesSync } from './preferences-sync';

const user: Identity = {
  id: '1',
  email: 'ala@example.pl',
  name: 'Ala',
  surname: 'Kowalska',
  preferences: { theme: 'light', language: 'pl', emailNotifications: false },
};

describe('PreferencesSync', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTanStackQuery(() => new QueryClient()),
        provideI18nTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function signedIn() {
    const sync = TestBed.inject(PreferencesSync);
    const auth = TestBed.inject(AuthStore);
    const preferences = TestBed.inject(PreferencesStore);
    const dispatch = TestBed.runInInjectionContext(() =>
      injectDispatch(preferencesEvents),
    );
    const login = auth.login({ email: user.email, password: 'x' });
    http.expectOne('/Identity/SignIn').flush(user);
    await login;
    TestBed.tick();
    return { sync, preferences, dispatch };
  }

  it('applies the server copy after sign-in', async () => {
    const { preferences } = await signedIn();
    expect(preferences.theme()).toBe('light');
    expect(preferences.emailNotifications()).toBe(false);
  });

  it('saves only what the user changed', async () => {
    const { sync, dispatch } = await signedIn();
    dispatch.themeSelected('system');
    await Promise.resolve();
    const req = http.expectOne('/Identity/UpdatePreferences');
    expect(req.request.body).toEqual({ theme: 'system' });
    req.flush({ ...user.preferences, theme: 'system' });
    expect(await sync.settled()).toBe(true);
  });

  it('rolls back and shows a snackbar when saving fails', async () => {
    const { sync, dispatch, preferences } = await signedIn();
    dispatch.emailNotificationsChanged(true);
    expect(preferences.emailNotifications()).toBe(true);
    await Promise.resolve();
    http
      .expectOne('/Identity/UpdatePreferences')
      .flush(null, { status: 500, statusText: 'Error' });
    expect(await sync.settled()).toBe(false);
    expect(preferences.emailNotifications()).toBe(false);
    expect(TestBed.inject(SnackbarStore).messages().at(-1)).toMatchObject({
      variant: 'error',
      title: 'Nie udało się zapisać',
    });
  });

  it('does not call the server for a guest', async () => {
    const sync = TestBed.inject(PreferencesSync);
    const dispatch = TestBed.runInInjectionContext(() =>
      injectDispatch(preferencesEvents),
    );
    dispatch.languageToggled();
    expect(await sync.settled()).toBe(true);
    http.match('/Identity/IsAuthorized').forEach((r) => r.flush(null));
    http.expectNone('/Identity/UpdatePreferences');
  });
});
