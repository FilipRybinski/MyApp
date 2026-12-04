---
name: nx-library
description: How the workspace is split into Nx projects and how to create a new library (feature, ui, data-access, util) with the right folder, tags, import path and test setup. Use when adding a library, moving code into a library, or deciding where new code belongs.
---

# Libraries in MyApp

## Layout

```
apps/web                 application shell: routes, app config, layout. Little logic.
apps/web-e2e             Playwright tests
libs/shared/ui           zard/ui components + shared presentational components  (type:ui,     scope:shared)
libs/shared/theme        design tokens, global CSS (no TS)                         (type:theme,  scope:shared)
libs/<scope>/feature-*   routed pages and smart components of one domain          (type:feature)
libs/<scope>/ui-*        presentational components of one domain                  (type:ui)
libs/<scope>/data-access-*  services, HTTP, state (signals)                       (type:data-access)
libs/<scope>/util-*      pure functions, types, constants                         (type:util)
libs/shared/state        global client state, NgRx SignalStore + events           (type:state)
```

`<scope>` is a domain (`auth`, `dashboard`...) or `shared` for code used by several domains. Import path: `@myapp/<scope>/<name>`.

## Dependency rules (enforced by `@nx/enforce-module-boundaries` in `eslint.config.mjs`)

- type: app → feature, ui, data-access, util, theme, state; feature → feature, ui, data-access, util, state; ui → ui, util, state; data-access → data-access, util, state; state → state, util; util → util.
- scope: a domain depends on itself and `scope:shared`; `scope:shared` only on `scope:shared`.
- Apps (`scope:web`) may use any `scope:shared` lib. When adding a new domain scope, add a constraint for it to `eslint.config.mjs` and allow it from `scope:web`.
- Import other libs only through their import path (`@myapp/...`), never by relative path across projects.

## Create a library

```bash
npx nx g @nx/angular:library \
  --directory=libs/auth/feature-login \
  --name=auth-feature-login \
  --importPath=@myapp/auth/feature-login \
  --tags=type:feature,scope:auth \
  --prefix=app \
  --unitTestRunner=vitest-analog \
  --no-interactive
```

Defaults from `nx.json`: ESLint, no NgModule. Then:

1. **Required fix for tests.** In the new `libs/.../vite.config.mts`, give the Angular plugin the absolute spec tsconfig, otherwise component inputs are not compiled in tests and silently keep their defaults:
   ```ts
   import { resolve } from 'node:path';
   // ...
   plugins: [angular({ tsconfig: resolve(import.meta.dirname, 'tsconfig.spec.json') })],
   ```
2. Delete the placeholder component the generator creates and clear `src/index.ts`.
3. Export the public API from `src/index.ts`. Anything not exported there is private to the lib.
4. Feature libs export routes (`export const authRoutes: Route[] = [...]`) that the app loads lazily:
   `{ path: 'auth', loadChildren: () => import('@myapp/auth/feature-login').then(m => m.authRoutes) }`.
5. Add a `typecheck` target (copy it from another lib's `project.json`: `ngc -p <lib>/tsconfig.lib.json --noEmit` + `tsc -p <lib>/tsconfig.spec.json --noEmit`). Specs are not type-checked by Vitest.
6. Add `...angularRules` (from `eslint.angular.mjs`) to the lib's `eslint.config.mjs`, after `...baseConfig`.
7. In the generated `vite.config.mts` remove `as const`.
8. If the lib has no spec files yet, `nx test` fails with "No test files found": add a first spec.

`vitest-analog` is used for libs because `vitest-angular` (the official Angular runner used by the app) requires buildable libs. Both run Vitest with the same TestBed API.

## Useful commands

```bash
npx nx show projects                 # list projects
npx nx graph                         # dependency graph in the browser
npx nx g @nx/angular:move --projectName=<name> --destination=libs/<new/path> --no-interactive
npx nx affected -t lint test build   # only what changed vs. the base branch (develop)
```
