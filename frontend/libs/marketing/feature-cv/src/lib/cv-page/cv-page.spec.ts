import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';
import { ZardSonnerService } from '@zard/components/sonner';

import cvPl from '../../i18n/pl.json';
import { CvPage } from './cv-page';

describe('CvPage', () => {
  const toast = { show: vi.fn(), success: vi.fn() };

  beforeEach(() => {
    toast.success.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideI18nTesting({ cv: cvPl }),
        { provide: ZardSonnerService, useValue: toast },
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(CvPage);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    return { fixture, el };
  }

  it('renders the profile, experience and contact section', async () => {
    const { el } = await render();
    expect(el.querySelector('h1')?.textContent).toContain('[Imię Nazwisko]');
    expect(el.querySelectorAll('ol > li')).toHaveLength(3);
    expect(el.querySelector('#contact h2')?.textContent).toContain(
      'Napisz do mnie',
    );
    expect(el.querySelectorAll('#contact-type option')).toHaveLength(4);
  });

  it('validates the contact form before sending', async () => {
    const { fixture, el } = await render();
    const form = el.querySelector<HTMLFormElement>('#contact form');
    form?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el.querySelector('#contact-name-error')?.textContent).toBe(
      'Podaj imię.',
    );
    expect(toast.success).not.toHaveBeenCalled();

    const fill = (selector: string, value: string) => {
      const field = el.querySelector<HTMLInputElement>(selector);
      if (field) {
        field.value = value;
        field.dispatchEvent(new Event('input'));
      }
    };
    fill('#contact-name', 'Ala');
    fill('#contact-email', 'ala@example.pl');
    fill('#contact-message', 'Dzień dobry');
    form?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(toast.success).toHaveBeenCalledWith(
      'Dziękuję za wiadomość! Odezwę się wkrótce.',
    );
  });
});
