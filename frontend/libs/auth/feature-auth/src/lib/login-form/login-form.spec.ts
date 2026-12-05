import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthStore } from '@myapp/auth/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import authPl from '../../i18n/pl.json';
import { LoginForm } from './login-form';

describe('LoginForm', () => {
  const store = { login: vi.fn(), resendConfirmationEmail: vi.fn() };

  beforeEach(() => {
    store.login.mockReset();
    store.resendConfirmationEmail.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideI18nTesting({ auth: authPl }),
        { provide: AuthStore, useValue: store },
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(LoginForm);
    const loggedIn = vi.fn();
    fixture.componentInstance.loggedIn.subscribe(loggedIn);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const fill = (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#${id}`);
      if (input) {
        input.value = value;
        input.dispatchEvent(new Event('input'));
      }
    };
    const submit = async () => {
      el.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { fixture, el, fill, submit, loggedIn };
  }

  it('shows field errors instead of sending an empty form', async () => {
    const { el, submit } = await render();
    await submit();
    expect(el.querySelector('#login-email-error')?.textContent).toBe(
      'Podaj adres e-mail.',
    );
    expect(el.querySelector('#login-password-error')?.textContent).toBe(
      'Podaj hasło.',
    );
    expect(
      el.querySelector('#login-email')?.getAttribute('aria-describedby'),
    ).toBe('login-email-error');
    expect(store.login).not.toHaveBeenCalled();
  });

  it('signs in and emits loggedIn', async () => {
    store.login.mockResolvedValue({});
    const { fill, submit, loggedIn } = await render();
    fill('login-email', ' ala@example.pl ');
    fill('login-password', 'haslo1234');
    await submit();
    expect(store.login).toHaveBeenCalledWith({
      email: 'ala@example.pl',
      password: 'haslo1234',
    });
    expect(loggedIn).toHaveBeenCalled();
  });

  it('shows the invalid credentials message from the backend', async () => {
    store.login.mockRejectedValue(
      new HttpErrorResponse({
        status: 400,
        error: { code: 'InvalidCredentials', reason: 'Invalid Credentials' },
      }),
    );
    const { el, fill, submit, loggedIn } = await render();
    fill('login-email', 'ala@example.pl');
    fill('login-password', 'zle');
    await submit();
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Nieprawidłowy e-mail lub hasło.',
    );
    expect(loggedIn).not.toHaveBeenCalled();
  });

  it('shows and hides the password', async () => {
    const { fixture, el } = await render();
    const toggle = el.querySelector<HTMLButtonElement>(
      'button[aria-label="Pokaż hasło"]',
    );
    toggle?.click();
    await fixture.whenStable();
    expect(el.querySelector('#login-password')?.getAttribute('type')).toBe(
      'text',
    );
    expect(toggle?.getAttribute('aria-label')).toBe('Ukryj hasło');
  });

  it('offers a new confirmation link for an unconfirmed e-mail', async () => {
    store.login.mockRejectedValue(
      new HttpErrorResponse({
        status: 403,
        error: { code: 'EmailNotConfirmed', reason: 'x' },
      }),
    );
    store.resendConfirmationEmail.mockResolvedValue(undefined);
    const { fixture, el, fill, submit } = await render();
    fill('login-email', 'ala@example.pl');
    fill('login-password', 'haslo1234');
    await submit();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'Potwierdź adres e-mail, aby się zalogować.',
    );

    [...el.querySelectorAll<HTMLButtonElement>('button')]
      .find((b) => b.textContent?.trim() === 'Wyślij link ponownie')
      ?.click();
    await fixture.whenStable();
    expect(store.resendConfirmationEmail).toHaveBeenCalledWith(
      'ala@example.pl',
    );
    expect(el.querySelector('[role="status"]')?.textContent).toContain(
      'Sprawdź skrzynkę',
    );
  });

  it('opens "forgot password" with the typed e-mail in the navigation state', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    const { el, fill } = await render();
    fill('login-email', 'ala@example.pl ');
    [...el.querySelectorAll<HTMLButtonElement>('button')]
      .find((b) => b.textContent?.trim() === 'Nie pamiętasz hasła?')
      ?.click();
    expect(navigate).toHaveBeenCalledWith(['/forgot-password'], {
      state: { email: 'ala@example.pl' },
    });
  });

  it('leaves server errors to the global snackbar', async () => {
    store.login.mockRejectedValue(new HttpErrorResponse({ status: 503 }));
    const { el, fill, submit } = await render();
    fill('login-email', 'ala@example.pl');
    fill('login-password', 'haslo1234');
    await submit();
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });
});
