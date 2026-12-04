import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';
import { ZardSonnerService } from '@zard/components/sonner';

import landingPl from '../../i18n/pl.json';
import { LandingPage } from './landing-page';

describe('LandingPage', () => {
  const toast = { show: vi.fn(), success: vi.fn() };

  beforeEach(() => {
    toast.show.mockClear();
    toast.success.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideI18nTesting({ landing: landingPl }),
        { provide: ZardSonnerService, useValue: toast },
      ],
    });
  });

  it('renders the hero and the section anchors', async () => {
    const fixture = TestBed.createComponent(LandingPage);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent).toContain('kosztować');
    for (const id of ['modules', 'how-it-works', 'idea']) {
      expect(el.querySelector(`#${id}`)).not.toBeNull();
    }
    const registerLinks = Array.from(
      el.querySelectorAll('a[href="/register"]'),
      (a) => a.textContent?.trim(),
    );
    expect(registerLinks).toContain('Załóż darmowe konto');
  });

  it('labels the idea field and keeps element ids unique', async () => {
    const fixture = TestBed.createComponent(LandingPage);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    const ids = Array.from(el.querySelectorAll('[id]'), (node) => node.id);
    expect(ids.length).toBe(new Set(ids).size);

    const label = el.querySelector('#idea label');
    const input = el.querySelector('#idea input');
    expect(label?.getAttribute('for')).toBe(input?.id);
    expect(label?.textContent?.trim()).toBe(landingPl.idea.label);
  });

  it('thanks for an idea and clears the field', async () => {
    const fixture = TestBed.createComponent(LandingPage);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const form = el.querySelector<HTMLFormElement>('#idea form');
    const input = el.querySelector<HTMLInputElement>('#idea input');
    if (!form || !input) {
      throw new Error('idea form not rendered');
    }

    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(toast.show).toHaveBeenCalledWith('Wpisz pomysł na moduł.');

    input.value = 'Kalkulator';
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    await fixture.whenStable();
    expect(toast.success).toHaveBeenCalledWith('Dziękujemy za pomysł!');
    expect(input.value).toBe('');
  });
});
