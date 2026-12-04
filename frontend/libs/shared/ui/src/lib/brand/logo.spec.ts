import { TestBed } from '@angular/core/testing';

import { Logo } from './logo';

describe('Logo', () => {
  it('shows the mark and the FR-TECH wordmark', async () => {
    const fixture = TestBed.createComponent(Logo);
    fixture.componentRef.setInput('size', 32);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('svg')?.getAttribute('width')).toBe('32');
    expect(el.textContent?.replace(/\s/g, '')).toBe('FR-TECH');
  });

  it('keeps an accessible name without the wordmark', async () => {
    const fixture = TestBed.createComponent(Logo);
    fixture.componentRef.setInput('showText', false);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent).toBe(
      'FR-TECH',
    );
  });
});
