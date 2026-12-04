import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { provideGsap } from './gsap-config';
import { mockReducedMotion } from './match-media.mock';
import { injectScrollReveal } from './scroll-reveal';

@Component({
  template: `
    <section data-reveal id="steps">
      <h2 data-reveal-item>Jak to działa</h2>
      <p data-reveal-item>Krok 1</p>
    </section>
    <section data-reveal id="contact">Kontakt</section>
    <section id="static">Bez animacji</section>
    @if (later()) {
      <section data-reveal id="later">Później</section>
    }
  `,
})
class RevealHost {
  /** Content rendered after the first render (like after i18n loads). */
  readonly later = signal<boolean>(false);

  constructor() {
    injectScrollReveal();
  }
}

function opacity(root: HTMLElement, selector: string): string | undefined {
  return root.querySelector<HTMLElement>(selector)?.style.opacity;
}

describe('injectScrollReveal', () => {
  beforeEach(() => {
    mockReducedMotion(false);
    TestBed.configureTestingModule({ providers: [provideGsap()] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('hides the marked sections until they scroll into view', async () => {
    const fixture = TestBed.createComponent(RevealHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    // Items of a section animate, not the section itself.
    expect(opacity(el, '#steps h2')).toBe('0');
    expect(opacity(el, '#steps p')).toBe('0');
    expect(opacity(el, '#steps')).toBe('');
    // A section without items animates as a whole.
    expect(opacity(el, '#contact')).toBe('0');
    expect(opacity(el, '#static')).toBe('');
  });

  it('animates sections that appear after the first render', async () => {
    const fixture = TestBed.createComponent(RevealHost);
    await fixture.whenStable();
    fixture.componentInstance.later.set(true);
    await fixture.whenStable();
    expect(opacity(fixture.nativeElement, '#later')).toBe('0');
  });

  it('restores the elements when the page is destroyed', async () => {
    const fixture = TestBed.createComponent(RevealHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    fixture.destroy();
    expect(opacity(el, '#contact')).toBe('');
  });

  it('does nothing when the user prefers reduced motion', async () => {
    mockReducedMotion(true);
    const fixture = TestBed.createComponent(RevealHost);
    await fixture.whenStable();
    expect(opacity(fixture.nativeElement, '#contact')).toBe('');
  });
});
