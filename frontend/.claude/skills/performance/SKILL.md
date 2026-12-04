---
name: performance
description: Making the web app (apps/web) smooth and fast - stutter, FPS drops, lag on clicks, theme switch or scroll, slow navigation or start, bundle size and the "initial exceeded maximum budget" warning. Use when the app feels slow or janky, when adding a heavy dependency or a global CSS/animation rule, or when asked what can still be optimized.
---

# Performance in MyApp

Two different problems, two different tools. Name which one you are fixing before changing code:

- **Jank**: dropped frames while the app runs (click, theme switch, scroll, animation). Cause: too much work per frame on the main thread.
- **Load**: the app or a page takes long to start or to open the first time. Cause: too much JavaScript in the initial bundle, or code fetched only on click.

## 1. Measure first

A fix without a measurement is a guess. Record the number you will compare against.

- **Dev mode is slower by design** (Angular dev checks, no minification, source maps, TanStack devtools). Compare with a production build before blaming the code: `npx nx serve web --configuration=production`. Smooth there means nothing to fix.
- **Jank:** Chrome DevTools, Performance tab, record the action. Long purple blocks (Recalculate Style, Layout) or green (Paint) point at CSS; yellow (Scripting) at code. Ask the user for the exported profile when you cannot record it yourself.
- **Load:** build with stats, then read the report:
  ```bash
  npx nx run web:build:production --statsJson=true --skip-nx-cache
  node .claude/skills/performance/bundle-report.mjs          # main-*.js by package
  node .claude/skills/performance/bundle-report.mjs <pkg>    # where <pkg> lands, and who pulls it into main
  ```
  The build prints the initial total against the 500 kB budget (`apps/web/project.json`).

## 2. Jank: known causes

| Cause                                                                                                                               | Fix                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| CSS rule on many elements (`body *`, `*`) with `transition` / `animation` of colors, shadows, filters: repaints the page each frame | Scope it to the elements that need it. Whole-page changes (theme) go through one View Transition cross-fade (`PreferencesStore`, skill `theme`) |
| Animating layout properties (`height`, `top`, `margin`, `width`)                                                                    | Animate `transform` and `opacity` only (GSAP: `x`, `y`, `scale`, `autoAlpha`, skill `gsap`)                                                     |
| One `effect()` reading unrelated signals: a change of one re-runs the work of all (theme change re-ran the language switch)         | One effect per concern                                                                                                                          |
| Reading layout in a loop or after each write (`getComputedStyle`, `getBoundingClientRect`, `offsetHeight`)                          | Read once per frame, batch writes after reads (`afterNextRender({ read, write })`)                                                              |
| `afterEveryRender` doing real work: it runs after every render of the whole app, not of its component                               | Exit early when nothing changed (compare a key, `WeakSet` of handled elements), as in `libs/shared/ui/src/lib/motion`                           |
| `backdrop-blur-*` on a `sticky` / `fixed` element: re-blurs on every scroll frame                                                   | Solid or semi-transparent token background (`bg-nav`) without blur on sticky elements                                                           |
| TanStack Query devtools panel open                                                                                                  | Close it while judging smoothness; it re-renders on every cache change                                                                          |

## 3. Load: rules for the initial bundle

- **Barrels decide the bundle.** Every file reachable from a barrel that `main.ts` / `app.config.ts` imports (e.g. `@myapp/shared/ui`) lands in `main-*.js`, even when only lazy pages use it. A heavy library used by a few pages goes behind a separate entry point (pattern: `@myapp/shared/ui/motion` → `libs/shared/ui/src/motion.ts`, path in `tsconfig.base.json`) or a dynamic `import()`.
- **No top-level side effects in eagerly loaded code**: a `registerPlugin()` call or an initializer in `app.config.ts` that touches a library pulls the whole library into main. Set it up on first use (pattern: `setupGsap()`).
- **Routes are lazy and preloaded**: `loadChildren` / `loadComponent`, and `withPreloading(PreloadAllModules)` in `apps/web/src/app/app.router.ts`, so the first click does not wait for a chunk.
- **Check a new dependency's cost** before adding it: build, `bundle-report.mjs <pkg>`. Prefer the slimmer entry (`zod/mini`, not `zod`) and named imports (`lucideEye`), never a whole icon set or namespace.
- **Not worth fighting**: `@angular/core` and `@angular/router` (~300 kB of main) are the framework.

## 4. Done when

- The number from step 1 improved, and you report before → after (FPS / profile, or kB of main and transfer size).
- `bundle-report.mjs <pkg>` shows the moved library outside `main-*.js`.
- `npm run check` passes; `npx nx e2e web-e2e` when routes, loading or animations changed (skill `testing`).
