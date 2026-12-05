import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { AuthStore } from '@myapp/auth/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import authPl from '../../i18n/pl.json';
import { RegisterForm } from './register-form';

describe('RegisterForm', () => {
  const store = { register: vi.fn() };

  beforeEach(() => {
    store.register.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideI18nTesting({ auth: authPl }),
        { provide: AuthStore, useValue: store },
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(RegisterForm);
    const registered = vi.fn();
    fixture.componentInstance.registered.subscribe(registered);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const fill = (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#register-${id}`);
      if (input) {
        input.value = value;
        input.dispatchEvent(new Event('input'));
      }
    };
    const fillValid = () => {
      fill('name', 'Ala');
      fill('surname', 'Kowalska');
      fill('email', 'ala@example.pl');
      fill('password', 'haslo1234');
      fill('confirmPassword', 'haslo1234');
      el.querySelector<HTMLInputElement>('#register-terms')?.click();
    };
    const submit = async () => {
      el.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const errorOf = (id: string) =>
      el.querySelector(`#register-${id}-error`)?.textContent?.trim();
    return { el, fill, fillValid, submit, errorOf, registered };
  }

  it('validates lengths, password strength, matching and consent', async () => {
    const { fill, submit, errorOf } = await render();
    fill('name', 'x'.repeat(51));
    fill('password', 'krotkie');
    fill('confirmPassword', 'inne');
    await submit();
    expect(errorOf('name')).toBe('Maksymalnie 50 znaków.');
    expect(errorOf('surname')).toBe('Podaj nazwisko.');
    expect(errorOf('password')).toBe(
      'Minimum 8 znaków, w tym co najmniej jedna cyfra.',
    );
    expect(errorOf('confirmPassword')).toBe('Hasła nie są takie same.');
    expect(errorOf('terms')).toBe(
      'Zaakceptuj regulamin i politykę prywatności.',
    );
    expect(store.register).not.toHaveBeenCalled();
  });

  it('registers and emits the e-mail', async () => {
    store.register.mockResolvedValue({});
    const { fillValid, submit, registered } = await render();
    fillValid();
    await submit();
    expect(store.register).toHaveBeenCalledWith({
      name: 'Ala',
      surname: 'Kowalska',
      email: 'ala@example.pl',
      password: 'haslo1234',
      acceptTerms: true,
    });
    expect(registered).toHaveBeenCalledWith('ala@example.pl');
  });

  it('puts backend validation errors under the right fields', async () => {
    store.register.mockRejectedValue(
      new HttpErrorResponse({
        status: 400,
        error: {
          code: 'VALIDATION_FAILED',
          errors: {
            email: [{ code: 'EMAIL_TAKEN', message: 'Zajęty.' }],
            password: [{ code: 'PASSWORD_NEEDS_DIGIT', message: 'Cyfra.' }],
          },
        },
      }),
    );
    const { el, fillValid, submit, errorOf, registered } = await render();
    fillValid();
    await submit();
    expect(errorOf('email')).toBe('Ten e-mail jest już zajęty.');
    expect(errorOf('password')).toBe(
      'Hasło musi mieć co najmniej 8 znaków i cyfrę.',
    );
    expect(el.querySelector('[role="alert"]')).toBeNull();
    expect(registered).not.toHaveBeenCalled();
  });

  it('leaves server errors to the global snackbar', async () => {
    store.register.mockRejectedValue(new HttpErrorResponse({ status: 500 }));
    const { el, fillValid, submit, registered } = await render();
    fillValid();
    await submit();
    expect(el.querySelector('[role="alert"]')).toBeNull();
    expect(registered).not.toHaveBeenCalled();
  });

  it('shows a general message for an unknown form error', async () => {
    store.register.mockRejectedValue(
      new HttpErrorResponse({ status: 400, error: { code: 'Other' } }),
    );
    const { el, fillValid, submit } = await render();
    fillValid();
    await submit();
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Coś poszło nie tak. Spróbuj ponownie później.',
    );
  });
});
