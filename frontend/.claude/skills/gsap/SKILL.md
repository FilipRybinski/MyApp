---
name: gsap
description: Animations with GSAP in this workspace - sections revealed on scroll, smooth scrolling to in-page anchors (routerLink + fragment), enter animations when a view or route parameter changes, and any new tween or timeline. Use when adding or changing an animation, a scroll effect or a link to a page section, or when a test fails because an element is hidden or mid-animation.
---

# GSAP in MyApp

GSAP (`gsap` in `package.json`, with the ScrollTo and ScrollTrigger plugins) lives in one place: `libs/shared/ui/src/lib/motion`. Pages and components import its helpers from `@myapp/shared/ui/motion` (entry file `libs/shared/ui/src/motion.ts`) and mark elements with data attributes. Only files in `motion/` import from `gsap`. A new kind of animation becomes a new helper there, exported from `src/motion.ts`.

**GSAP stays out of the initial bundle.** Everything reachable from the main `@myapp/shared/ui` barrel (loaded at app start) lands in `main.js`, so the helpers live behind the separate `/motion` entry, and the barrel exports only `provideGsap`, which loads GSAP by dynamic import. Keep it that way: after a change, `npx nx run web:build:production --statsJson=true` and check that no `node_modules/gsap` input sits in the `main-*.js` output of `dist/apps/web/browser-stats.json`.

| File                        | Holds                                                                                                                  |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `motion-settings.ts`        | `MOTION` (durations, stagger, easings, offsets, reveal start) and `prefersReducedMotion()`: the timing source for GSAP |
| `gsap-setup.ts`             | `setupGsap()`: registers the plugins and the defaults once, on first use. Every helper calls it before animating       |
| `gsap-config.ts`            | `provideGsap()` (in `apps/web/src/app/app.config.ts`): swaps Angular's `ViewportScroller` for `GsapViewportScroller`   |
| `gsap-viewport-scroller.ts` | smooth scroll to router anchors. GSAP is loaded by dynamic import on the first anchor scroll                           |
| `scroll-reveal.ts`          | `injectScrollReveal()`                                                                                                 |
| `enter-animation.ts`        | `injectEnterAnimation(trigger)`                                                                                        |
| `match-media.mock.ts`       | `mockReducedMotion(reduce)` for specs (jsdom has no `matchMedia`, which ScrollTrigger needs)                           |

## Recipes

**Sections that appear while scrolling** (landing page, CV):

```ts
constructor() {
  injectScrollReveal();
}
```

```html
<section id="how-it-works" data-reveal class="scroll-mt-4 ...">
  <h2 data-reveal-item>...</h2>
  @for (step of steps; track step.n) {
  <li data-reveal-item>...</li>
  }
</section>
```

`data-reveal` marks the section, which is the ScrollTrigger trigger. Its `data-reveal-item` children fade in and slide up one after another. A section without items animates as a whole. Each section animates once.

**Link to a section of a page**: a plain router link, nothing GSAP-specific.

```html
<a routerLink="/" fragment="modules">...</a>
<section id="modules" class="scroll-mt-4">...</section>
```

The scroller tweens to the anchor and keeps the target's `scroll-mt-*` as the offset. Add the anchor name to `AppFragment` in `libs/shared/util-models/src/lib/routes.ts`. Back/forward and new pages restore their position instantly.

**Animation when a value changes** (a reused route component, a tab):

```ts
constructor() {
  injectEnterAnimation(this.current); // a signal or any () => value
}
```

Elements marked `data-motion` animate on the first render that has content, and again every time the trigger's value changes (`ModulePage` in `/app`).

## Rules for a new helper

Copy the shape of `scroll-reveal.ts`:

- Read `inject(ElementRef)` and query elements by a `data-*` attribute inside the host.
- Animate in a render hook (`afterEveryRender` / `afterNextRender`), so it runs only in the browser (SSR-safe) and after the DOM exists.
- **Content arrives late.** Templates under `*transloco` render only after the translations load, and `@if` blocks appear later. Pick elements up after every render and remember the ones already done (`WeakSet`), instead of querying once.
- Create tweens inside a `gsap.context(..., host)` and call `context.revert()` in `DestroyRef.onDestroy`.
- Use `gsap.from` with `clearProps: 'opacity,visibility,transform'`, so the element ends in its own CSS state.
- Return early when `prefersReducedMotion()` is true: no tween, content shown as it is, anchors jumped to. Call `setupGsap()` right after that check, before the first tween: registering ScrollTrigger needs `matchMedia`, which page specs (jsdom) do not have.
- Animate `autoAlpha` and transforms (`x`, `y`, `scale`) only. Layout properties (`height`, `top`, `margin`) shift the page and hurt CLS (skill `seo`).
- Take timings from `MOTION` and add a new key there when needed. CSS transitions (hover, theme switch) keep using the theme tokens `--duration-*` / `--ease-standard` (skill `theme`).
- Export the helper from `src/motion.ts` only when another lib uses it (Knip). Never from the main barrel `src/index.ts`.

## Tests

- **Unit (Vitest, `libs/shared/ui`):** start each spec with `mockReducedMotion(false)` before `TestBed.configureTestingModule`. Then:
  - `gsap.from` sets the start state at once, so a hidden element has `style.opacity === '0'`.
  - `gsap.globalTimeline.progress(1)` jumps to the end.
  - Cover the reduced-motion branch with `mockReducedMotion(true)`.
  - Pages that use the helpers need nothing: without `matchMedia` the helpers treat motion as reduced and skip.
- **e2e (Playwright):** an element marked `data-reveal` below the fold is hidden until it scrolls into view.
  - Assert on what is above the fold (the `h1`).
  - Or reach the section the way a user does: click its link, then `toBeInViewport()` and `toBeVisible()`.
  - Tests about content, not motion: `test.use({ reducedMotion: 'reduce' })` shows everything at once.
  - Examples: `apps/web-e2e/src/public.spec.ts`, describe `section links (GSAP)`.
- Before finishing: `npm run check` and `npx nx e2e web-e2e` (skill `testing`).
