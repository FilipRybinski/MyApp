import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthStore } from '@myapp/auth/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import authPl from '../../i18n/pl.json';
import { ResetPasswordPage } from './reset-password-page';

describe('ResetPasswordPage', () => {
  const store = { resetPassword: vi.fn() };

  beforeEach(() => {
    store.resetPassword.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'reset-password', component: ResetPasswordPage }],
          withComponentInputBinding(),
        ),
        provideI18nTesting({ auth: authPl }),
        { provide: AuthStore, useValue: store },
      ],
    });
  });

  async function open(url = '/reset-password?token=tok') {
    const harness = await RouterTestingHarness.create(url);
    const el = harness.routeNativeElement ?? document.createElement('div');
    const fill = async (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#reset-${id}`);
      if (input) {
        input.value = value;
        input.dispatchEvent(new Event('input'));
      }
      await harness.fixture.whenStable();
    };
    const submitButton = () =>
      el.querySelector<HTMLButtonElement>('button[type="submit"]');
    const submit = async () => {
      el.querySelector('form')?.dispatchEvent(new Event('submit'));
      await harness.fixture.whenStable();
    };
    return { el, fill, submit, submitButton };
  }

  it('checks the requirements live and blocks saving until they are met', async () => {
    const { el, fill, submitButton } = await open();
    expect(submitButton()?.disabled).toBe(true);
    await fill('password', 'krotkie');
    expect(el.textContent).toContain('(niespełnione)');
    await fill('password', 'haslo1234');
    expect(el.textContent).not.toContain('(niespełnione)');
    await fill('confirmPassword', 'inne');
    expect(el.textContent).toContain('Hasła nie są takie same.');
    expect(submitButton()?.disabled).toBe(true);
    await fill('confirmPassword', 'haslo1234');
    expect(submitButton()?.disabled).toBe(false);
  });

  it('saves the new password with the token', async () => {
    store.resetPassword.mockResolvedValue(undefined);
    const { el, fill, submit } = await open();
    await fill('password', 'haslo1234');
    await fill('confirmPassword', 'haslo1234');
    await submit();
    expect(store.resetPassword).toHaveBeenCalledWith({
      token: 'tok',
      password: 'haslo1234',
    });
    expect(el.textContent).toContain('Hasło zostało zmienione');
    expect(el.querySelector('a[href="/login"]')).not.toBeNull();
  });

  it('shows "Link wygasł" when the link is used up', async () => {
    store.resetPassword.mockRejectedValue(
      new HttpErrorResponse({
        status: 400,
        error: { code: 'InvalidAccountLink' },
      }),
    );
    const { el, fill, submit } = await open();
    await fill('password', 'haslo1234');
    await fill('confirmPassword', 'haslo1234');
    await submit();
    expect(el.textContent).toContain('Link do resetu hasła wygasł');
  });

  it('shows "Link wygasł" at once without a token', async () => {
    const { el } = await open('/reset-password');
    expect(el.textContent).toContain('Link do resetu hasła wygasł');
  });
});
