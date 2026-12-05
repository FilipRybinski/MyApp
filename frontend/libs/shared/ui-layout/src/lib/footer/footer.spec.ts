import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import { VISITOR } from '../session/visitor';
import { Footer } from './footer';

describe('Footer', () => {
  it('shows the tagline, links and the current year', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideI18nTesting()],
    });
    const fixture = TestBed.createComponent(Footer);
    fixture.componentRef.setInput('links', [
      { labelKey: 'nav.contact', link: '/cv', fragment: 'contact' },
    ]);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Proste narzędzia dla każdego');
    expect(el.textContent).toContain(`© ${new Date().getFullYear()} FR-TECH`);
    expect(el.querySelector('a[href="/cv#contact"]')?.textContent?.trim()).toBe(
      'Kontakt',
    );
  });

  it('hides links to the landing page when signed in', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideI18nTesting(),
        {
          provide: VISITOR,
          useValue: signal({ signedIn: true, hasPanel: true }),
        },
      ],
    });
    const fixture = TestBed.createComponent(Footer);
    fixture.componentRef.setInput('links', [
      { labelKey: 'nav.modules', link: '/', fragment: 'modules' },
      { labelKey: 'nav.cv', link: '/cv' },
    ]);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('a[href="/#modules"]')).toBeNull();
    expect(el.querySelector('a[href="/cv"]')).not.toBeNull();
  });
});
