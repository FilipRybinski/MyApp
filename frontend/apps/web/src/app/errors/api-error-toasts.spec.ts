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
import { SnackbarStore } from '@myapp/shared/state';
import { errorToast } from '@myapp/shared/util-config';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';
import { firstValueFrom } from 'rxjs';

import { apiErrorInterceptor } from './api-error-toasts';

describe('apiErrorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let snackbar: SnackbarStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideI18nTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    snackbar = TestBed.inject(SnackbarStore);
  });

  afterEach(() => backend.verify());

  /** Sends a request, fails it and returns the error the caller got. */
  async function fail(
    status: number,
    body: object | null,
    context = errorToast('all'),
    headers: Record<string, string> = {},
  ) {
    const result = firstValueFrom(http.get('/Notification', { context }));
    backend.expectOne('/Notification').flush(body, {
      status,
      statusText: 'Error',
      headers,
    });
    return result.catch((error: unknown) => error);
  }

  const last = () => snackbar.messages().at(-1);

  it('shows a server error that stays, and still rethrows it', async () => {
    const error = await fail(503, { code: 'InternalClient', reason: 'x' });
    expect(error).toMatchObject({ status: 503 });
    expect(last()).toMatchObject({
      variant: 'error',
      title: 'Coś poszło nie tak',
      text: 'Serwer nie odpowiada. Spróbuj ponownie za chwilę.',
      duration: null,
    });
  });

  it('warns about limits with the Retry-After', async () => {
    await fail(429, { code: 'TOO_MANY_ATTEMPTS' }, errorToast('all'), {
      'Retry-After': '30',
    });
    expect(last()).toMatchObject({
      variant: 'warning',
      title: 'Za dużo prób',
      text: 'Spróbuj ponownie za 30 s.',
    });
  });

  it('warns that the session expired', async () => {
    await fail(401, null);
    expect(last()).toMatchObject({
      variant: 'warning',
      title: 'Sesja wygasła',
    });
  });

  it('prefers the localized reason of the backend', async () => {
    await fail(400, {
      code: 'VALIDATION_FAILED',
      reason: 'Nie możesz napisać do siebie.',
    });
    expect(last()).toMatchObject({
      variant: 'error',
      title: 'Popraw dane',
      text: 'Nie możesz napisać do siebie.',
    });
  });

  it('leaves 4xx to the form in "unexpected" mode', async () => {
    await fail(400, { code: 'InvalidCredentials' }, errorToast('unexpected'));
    expect(snackbar.messages()).toHaveLength(0);
    await fail(500, null, errorToast('unexpected'));
    expect(snackbar.messages()).toHaveLength(1);
  });

  it('stays silent in "none" mode', async () => {
    await fail(500, null, errorToast('none'));
    expect(snackbar.messages()).toHaveLength(0);
  });
});
