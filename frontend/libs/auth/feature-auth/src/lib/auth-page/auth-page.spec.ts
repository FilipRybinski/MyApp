import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  UrlSegment,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthStore } from '@myapp/auth/data-access';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import authPl from '../../i18n/pl.json';
import { authMatcher } from '../auth.routes';
import { AuthPage } from './auth-page';

/** The element of the routed component. */
function routeElement(harness: RouterTestingHarness): HTMLElement {
  const element = harness.routeNativeElement;
  if (!element) {
    throw new Error('no routed component');
  }
  return element;
}

describe('AuthPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ matcher: authMatcher, component: AuthPage }],
          withComponentInputBinding(),
        ),
        provideI18nTesting({ auth: authPl }),
        {
          provide: AuthStore,
          useValue: {
            login: vi.fn(),
            register: vi.fn(async () => ({})),
            resendConfirmationEmail: vi.fn(async () => undefined),
          },
        },
      ],
    });
  });

  const selected = (el: HTMLElement) =>
    el.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim();

  it('shows the tab from the URL', async () => {
    const harness = await RouterTestingHarness.create('/register');
    const el = routeElement(harness);
    expect(selected(el)).toBe('Rejestracja');
    expect(el.querySelector('app-register-form')).not.toBeNull();
  });

  it('changes the URL when a tab is clicked, keeping the query', async () => {
    const harness = await RouterTestingHarness.create(
      '/login?returnUrl=%2Fapp%2Ffiles',
    );
    const el = routeElement(harness);
    expect(selected(el)).toBe('Logowanie');

    el.querySelector<HTMLButtonElement>('#tab-register')?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe(
      '/register?returnUrl=%2Fapp%2Ffiles',
    );
    expect(selected(el)).toBe('Rejestracja');
  });
});

describe('AuthPage after registration', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ matcher: authMatcher, component: AuthPage }],
          withComponentInputBinding(),
        ),
        provideI18nTesting({ auth: authPl }),
        {
          provide: AuthStore,
          useValue: { register: vi.fn(async () => ({})) },
        },
      ],
    });
  });

  it('shows "Sprawdź skrzynkę" instead of signing in', async () => {
    const harness = await RouterTestingHarness.create('/register');
    const el = routeElement(harness);
    const fill = (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#register-${id}`);
      if (input) {
        input.value = value;
        input.dispatchEvent(new Event('input'));
      }
    };
    fill('name', 'Ala');
    fill('surname', 'Kowalska');
    fill('email', 'ala@example.pl');
    fill('password', 'haslo1234');
    fill('confirmPassword', 'haslo1234');
    el.querySelector<HTMLInputElement>('#register-terms')?.click();
    el.querySelector('form')?.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();

    const status = el.querySelector('[role="status"]');
    expect(status?.textContent).toContain(
      'Wysłaliśmy link na ala@example.pl. Link jest ważny 24 godziny.',
    );
    expect(el.textContent).toContain('wyślij ponownie za');
    expect(el.querySelector('[role="tablist"]')).toBeNull();
  });
});

describe('authMatcher', () => {
  it('matches only /login and /register', () => {
    const match = (...paths: string[]) =>
      authMatcher(paths.map((path) => new UrlSegment(path, {})));
    expect(match('login')?.posParams?.['mode']?.path).toBe('login');
    expect(match('register')).not.toBeNull();
    expect(match('logowanie')).toBeNull();
    expect(match('login', 'x')).toBeNull();
  });
});
