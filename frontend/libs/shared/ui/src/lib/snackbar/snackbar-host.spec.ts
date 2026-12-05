import { TestBed } from '@angular/core/testing';
import { SnackbarStore } from '@myapp/shared/state';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import { SnackbarHost } from './snackbar-host';

describe('SnackbarHost', () => {
  it('shows messages with the right role and closes them', async () => {
    TestBed.configureTestingModule({ providers: [provideI18nTesting()] });
    const store = TestBed.inject(SnackbarStore);
    const fixture = TestBed.createComponent(SnackbarHost);
    store.success(
      'Zapisano zmiany',
      'Twoje preferencje zostały zaktualizowane.',
    );
    store.error('Nie udało się zapisać');
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[role="status"]')?.textContent).toContain(
      'Zapisano zmiany',
    );
    const alert = el.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Nie udało się zapisać');

    alert
      ?.querySelector<HTMLButtonElement>(
        'button[aria-label="Zamknij powiadomienie"]',
      )
      ?.click();
    await fixture.whenStable();
    expect(el.querySelector('[role="alert"]')).toBeNull();
    expect(store.messages()).toHaveLength(1);
  });
});
