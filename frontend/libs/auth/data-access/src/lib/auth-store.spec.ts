import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Events } from '@ngrx/signals/events';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';

import { authEvents } from './auth-events';
import { authQueryKeys } from './auth-queries';
import { AuthStore } from './auth-store';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';
import { credentialsInterceptor } from './credentials.interceptor';
import type { Identity } from './models';

const user: Identity = {
  id: '1',
  email: 'ala@example.pl',
  name: 'Ala',
  surname: 'Kowalska',
};

describe('AuthStore', () => {
  let store: AuthStore;
  let http: HttpTestingController;
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([credentialsInterceptor])),
        provideHttpClientTesting(),
        provideTanStackQuery(() => queryClient),
        provideI18nTesting(),
      ],
    });
    store = TestBed.inject(AuthStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  /** Answers the (deduplicated) IsAuthorized request(s). */
  function answerSession(
    body: Identity | null,
    init?: { status: number; statusText: string },
  ) {
    const requests = http.match('/Identity/IsAuthorized');
    expect(requests.length).toBeGreaterThan(0);
    for (const request of requests) {
      expect(request.request.withCredentials).toBe(true);
      request.flush(body, init);
    }
  }

  async function signedOut() {
    const done = store.restoreSession();
    answerSession(null);
    await done;
  }

  it('restores a session and sends the cookie', async () => {
    const done = store.restoreSession();
    answerSession(user);
    await done;
    expect(store.user()).toEqual(user);
    expect(store.isAuthenticated()).toBe(true);
    expect(store.status()).toBe('authenticated');
  });

  it('asks the backend only once: the session is cached', async () => {
    const done = store.restoreSession();
    answerSession(user);
    await done;
    await store.restoreSession();
    http.expectNone('/Identity/IsAuthorized');
    expect(queryClient.getQueryData(authQueryKeys.session())).toEqual(user);
  });

  it('treats an empty IsAuthorized response as signed out', async () => {
    await signedOut();
    expect(store.status()).toBe('anonymous');
  });

  it('treats a failed or malformed IsAuthorized response as signed out', async () => {
    const done = store.restoreSession();
    answerSession(null, { status: 500, statusText: 'Error' });
    await done;
    expect(store.status()).toBe('anonymous');
  });

  it('logs in, caches the user and dispatches signedIn', async () => {
    await signedOut();
    const events: string[] = [];
    TestBed.inject(Events)
      .on(authEvents.signedIn)
      .subscribe((event) => events.push(event.payload.email));

    const done = store.login({ email: user.email, password: 'haslo1234' });
    const req = http.expectOne('/Identity/SignIn');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: user.email,
      password: 'haslo1234',
    });
    req.flush(user);
    await expect(done).resolves.toEqual(user);
    expect(store.isAuthenticated()).toBe(true);
    expect(events).toEqual([user.email]);
  });

  it('rejects a response that does not match the contract', async () => {
    await signedOut();
    const done = store.login({ email: user.email, password: 'haslo1234' });
    http.expectOne('/Identity/SignIn').flush({ id: '' });
    await expect(done).rejects.toThrow();
    expect(store.isAuthenticated()).toBe(false);
  });

  it('rethrows a failed login and stays signed out', async () => {
    await signedOut();
    const done = store.login({ email: user.email, password: 'zle' });
    http
      .expectOne('/Identity/SignIn')
      .flush(
        { code: 'InvalidCredentials', reason: 'Invalid Credentials' },
        { status: 400, statusText: 'Bad Request' },
      );
    await expect(done).rejects.toMatchObject({ status: 400 });
    expect(store.isAuthenticated()).toBe(false);
  });

  it('registers without signing in, with the language of the e-mails', async () => {
    await signedOut();
    const request = {
      email: user.email,
      name: 'Ala',
      surname: 'Kowalska',
      password: 'haslo1234',
      acceptTerms: true,
    };
    const done = store.register(request);
    const req = http.expectOne('/Identity/SignUp');
    expect(req.request.body).toEqual({ ...request, language: 'pl' });
    req.flush(user);
    await done;
    expect(store.isAuthenticated()).toBe(false);
  });

  it('clears the user and cached data on logout, even when it fails', async () => {
    const restore = store.restoreSession();
    answerSession(user);
    await restore;
    queryClient.setQueryData(['projects'], ['secret']);
    let signedOutEvents = 0;
    TestBed.inject(Events)
      .on(authEvents.signedOut)
      .subscribe(() => signedOutEvents++);

    const done = store.logout();
    http
      .expectOne('/Identity/Logout')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    await done;
    expect(store.user()).toBeNull();
    expect(store.status()).toBe('anonymous');
    expect(queryClient.getQueryData(['projects'])).toBeUndefined();
    expect(signedOutEvents).toBe(1);
  });

  type LinkMethod =
    'confirmEmail' | 'resendConfirmationEmail' | 'forgotPassword';
  const linkCases: [LinkMethod, string, string, Record<string, string>][] = [
    ['confirmEmail', 'abc', '/Identity/ConfirmEmail', { token: 'abc' }],
    [
      'resendConfirmationEmail',
      'a@b.pl',
      '/Identity/ResendConfirmationEmail',
      { email: 'a@b.pl' },
    ],
    [
      'forgotPassword',
      'a@b.pl',
      '/Identity/ForgotPassword',
      { email: 'a@b.pl' },
    ],
  ];

  it.each(linkCases)('%s posts to %s', async (method, arg, url, body) => {
    const done = store[method](arg);
    const req = http.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    expect(req.request.withCredentials).toBe(true);
    req.flush(null, { status: 204, statusText: 'No Content' });
    await expect(done).resolves.toBeUndefined();
  });

  it('resets the password with the token from the link', async () => {
    const done = store.resetPassword({ token: 't', password: 'haslo1234' });
    const req = http.expectOne('/Identity/ResetPassword');
    expect(req.request.body).toEqual({ token: 't', password: 'haslo1234' });
    req.flush(null, { status: 204, statusText: 'No Content' });
    await done;
  });

  it('sends the cookie to the other gateway services too', async () => {
    const client = TestBed.inject(HttpClient);
    const done = firstValueFrom(client.get('/Notification/unread-count'));
    const req = http.expectOne('/Notification/unread-count');
    expect(req.request.withCredentials).toBe(true);
    req.flush({ count: 0 });
    await done;
  });
});
