import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthStore } from '@myapp/auth/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import authPl from '../../i18n/pl.json';
import { ForgotPasswordPage } from './forgot-password-page';

describe('ForgotPasswordPage', () => {
  const store = { forgotPassword: vi.fn(async () => undefined) };

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    store.forgotPassword.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'forgot-password', component: ForgotPasswordPage },
        ]),
        provideI18nTesting({ auth: authPl }),
        { provide: AuthStore, useValue: store },
      ],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('prefills the e-mail from the login page and sends the link', async () => {
    history.replaceState({ email: 'ala@example.pl' }, '');
    const harness = await RouterTestingHarness.create('/forgot-password');
    const el = harness.routeNativeElement ?? document.createElement('div');
    await harness.fixture.whenStable();
    const input = el.querySelector<HTMLInputElement>('input[type="email"]');
    expect(input?.value).toBe('ala@example.pl');

    el.querySelector('form')?.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();
    expect(store.forgotPassword).toHaveBeenCalledWith('ala@example.pl');
    expect(el.querySelector('[role="status"]')?.textContent).toContain(
      'Sprawdź skrzynkę',
    );
    expect(el.textContent).toContain('wyślij ponownie za');
    expect(el.textContent).toContain('1:00');

    vi.advanceTimersByTime(60_000);
    await harness.fixture.whenStable();
    const again = [...el.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === 'wyślij ponownie',
    );
    again?.click();
    await harness.fixture.whenStable();
    expect(store.forgotPassword).toHaveBeenCalledTimes(2);
  });
});
