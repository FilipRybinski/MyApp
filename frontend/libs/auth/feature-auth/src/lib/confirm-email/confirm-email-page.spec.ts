import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthStore } from '@myapp/auth/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import authPl from '../../i18n/pl.json';
import { ConfirmEmailPage } from './confirm-email-page';

describe('ConfirmEmailPage', () => {
  const store = {
    confirmEmail: vi.fn(),
    isAuthenticated: signal(false),
  };

  beforeEach(() => {
    store.confirmEmail.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'confirm-email', component: ConfirmEmailPage }],
          withComponentInputBinding(),
        ),
        provideI18nTesting({ auth: authPl }),
        { provide: AuthStore, useValue: store },
      ],
    });
  });

  async function open(url: string) {
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    await harness.fixture.whenStable();
    return harness.routeNativeElement ?? document.createElement('div');
  }

  it('confirms the token once and offers to sign in', async () => {
    store.confirmEmail.mockResolvedValue(undefined);
    const el = await open('/confirm-email?token=abc');
    expect(store.confirmEmail).toHaveBeenCalledOnce();
    expect(store.confirmEmail).toHaveBeenCalledWith('abc');
    expect(el.querySelector('h1')?.textContent).toContain(
      'Adres e-mail potwierdzony',
    );
    expect(el.querySelector('a[href="/login"]')?.textContent).toContain(
      'Zaloguj się',
    );
  });

  it('shows "Link wygasł" for an invalid or used link', async () => {
    store.confirmEmail.mockRejectedValue(
      new HttpErrorResponse({
        status: 400,
        error: { code: 'InvalidAccountLink' },
      }),
    );
    const el = await open('/confirm-email?token=used');
    expect(el.textContent).toContain('Link potwierdzający wygasł');
    expect(el.textContent).toContain('Wyślij nowy link');
  });

  it('shows "Link wygasł" without a token, without calling the API', async () => {
    const el = await open('/confirm-email');
    expect(store.confirmEmail).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Link potwierdzający wygasł');
  });

  it('offers a retry after a server error', async () => {
    store.confirmEmail.mockRejectedValue(
      new HttpErrorResponse({ status: 503 }),
    );
    const el = await open('/confirm-email?token=abc');
    expect(el.textContent).toContain('Nie udało się potwierdzić adresu');
    expect(el.textContent).toContain('Spróbuj ponownie');
  });
});
