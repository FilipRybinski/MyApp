import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { gsap } from 'gsap';

import { injectEnterAnimation } from './enter-animation';
import { provideGsap } from './gsap-config';
import { mockReducedMotion } from './match-media.mock';

@Component({
  template: `
    <h1 data-motion>Tytuł {{ section() }}</h1>
    @if (loaded()) {
      <p data-motion>Opis</p>
    }
    <p class="static">Bez animacji</p>
  `,
})
class AnimatedHost {
  readonly section = signal<string>('a');
  readonly loaded = signal<boolean>(true);

  constructor() {
    injectEnterAnimation(this.section);
  }
}

describe('injectEnterAnimation', () => {
  beforeEach(() => {
    mockReducedMotion(false);
    TestBed.configureTestingModule({ providers: [provideGsap()] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts the marked elements hidden and animates them in', async () => {
    const fixture = TestBed.createComponent(AnimatedHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    const items = el.querySelectorAll<HTMLElement>('[data-motion]');
    expect(items).toHaveLength(2);
    items.forEach((item) => expect(item.style.opacity).toBe('0'));
    expect(el.querySelector<HTMLElement>('.static')?.style.opacity).toBe('');

    // Jump to the end: the inline styles are cleared.
    gsap.globalTimeline.progress(1);
    items.forEach((item) => expect(item.style.opacity).toBe(''));
  });

  it('waits for the content before the first animation', async () => {
    const fixture = TestBed.createComponent(AnimatedHost);
    fixture.componentInstance.loaded.set(false);
    // Only the title: animated, and not again when the rest appears.
    await fixture.whenStable();
    gsap.globalTimeline.progress(1);
    fixture.componentInstance.loaded.set(true);
    await fixture.whenStable();
    const description: HTMLElement = fixture.nativeElement.querySelector('p');
    expect(description.style.opacity).toBe('');
  });

  it('runs again when the trigger changes', async () => {
    const fixture = TestBed.createComponent(AnimatedHost);
    await fixture.whenStable();
    gsap.globalTimeline.progress(1);
    const title: HTMLElement = fixture.nativeElement.querySelector('h1');
    expect(title.style.opacity).toBe('');

    fixture.componentInstance.section.set('b');
    await fixture.whenStable();
    expect(title.style.opacity).toBe('0');
  });

  it('does nothing when the user prefers reduced motion', async () => {
    mockReducedMotion(true);
    const fixture = TestBed.createComponent(AnimatedHost);
    await fixture.whenStable();
    const title: HTMLElement = fixture.nativeElement.querySelector('h1');
    expect(title.style.opacity).toBe('');
  });
});
