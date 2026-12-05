import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthStore } from '@myapp/auth/data-access';
import { PreferencesStore } from '@myapp/shared/state';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import authPl from '../../i18n/pl.json';
import { UnsubscribePage } from './unsubscribe-page';

describe('UnsubscribePage', () => {
  const store = { unsubscribe: vi.fn(), isAuthenticated: signal(true) };

  beforeEach(() => {
    store.unsubscribe.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'unsubscribe', component: UnsubscribePage }],
          withComponentInputBinding(),
        ),
        provideI18nTesting({ auth: authPl }),
        { provide: AuthStore, useValue: store },
      ],
    });
  });

  async function open(url = '/unsubscribe?token=tok') {
    const harness = await RouterTestingHarness.create(url);
    const el = harness.routeNativeElement ?? document.createElement('div');
    const click = async (text: string) => {
      [...el.querySelectorAll<HTMLButtonElement>('button')]
        .find((b) => b.textContent?.trim() === text)
        ?.click();
      await harness.fixture.whenStable();
    };
    return { el, click };
  }

  it('asks first and never calls the API on entry', async () => {
    const { el } = await open();
    expect(store.unsubscribe).not.toHaveBeenCalled();
    expect(el.querySelector('h1')?.textContent).toContain(
      'Wyłączyć powiadomienia e-mail?',
    );
    expect(TestBed.inject(Meta).getTag('name="robots"')?.content).toBe(
      'noindex',
    );
  });

  it('unsubscribes after the click and turns the local switch off', async () => {
    store.unsubscribe.mockResolvedValue('a•••@przyklad.pl');
    const { el, click } = await open();
    await click('Wyłącz powiadomienia e-mail');
    expect(store.unsubscribe).toHaveBeenCalledWith('tok');
    expect(el.textContent).toContain('Powiadomienia e-mail wyłączone');
    expect(el.textContent).toContain('a•••@przyklad.pl');
    expect(TestBed.inject(PreferencesStore).emailNotifications()).toBe(false);
  });

  it('shows "Link jest nieaktualny" for a bad link', async () => {
    store.unsubscribe.mockRejectedValue(
      new HttpErrorResponse({
        status: 400,
        error: { code: 'InvalidAccountLink' },
      }),
    );
    const { el, click } = await open();
    await click('Wyłącz powiadomienia e-mail');
    expect(el.textContent).toContain('Link jest nieaktualny');
    expect(el.querySelector('a[href="/app/preferences"]')).not.toBeNull();
  });

  it('keeps the button after a server error', async () => {
    store.unsubscribe.mockRejectedValue(new HttpErrorResponse({ status: 503 }));
    const { el, click } = await open();
    await click('Wyłącz powiadomienia e-mail');
    expect(el.textContent).toContain('Wyłączyć powiadomienia e-mail?');
  });

  it('shows "Link jest nieaktualny" without a token', async () => {
    const { el } = await open('/unsubscribe');
    expect(el.textContent).toContain('Link jest nieaktualny');
  });
});
