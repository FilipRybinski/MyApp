---
name: angular-component
description: Conventions for writing Angular code in this workspace (components, services, routes, forms, signals). Use whenever creating or changing an Angular component, directive, pipe, service or route in apps/ or libs/.
---

# Angular code in MyApp

Angular 22, zoneless, standalone only. Generate files with Nx, then write the code by these rules.

## Generate

```bash
# component: the path ends with <folder>/<name>; files are created in <folder>
npx nx g @nx/angular:component apps/web/src/app/shell/header/header --no-interactive
# service / guard / interceptor / resolver: Angular schematics with --project and --path
npx nx g @schematics/angular:service auth --project=web --path=apps/web/src/app/core --no-interactive
# directive / pipe
npx nx g @nx/angular:directive libs/<scope>/<lib>/src/lib/<name>/<name> --no-interactive
```

Components are generated without a stylesheet (defaults in `nx.json`). Add `--dry-run` to preview.

## Rules

- Standalone components (never NgModules; do not write `standalone: true`, it is the default).
- Do not write `changeDetection`: OnPush is the default since Angular 22.
- Services: `@Service()` (Angular 22) instead of `@Injectable({ providedIn: 'root' })`.
- State with signals: `signal()`, `computed()`, `linkedSignal()`, `resource()` / `httpResource()` for async data. No `BehaviorSubject` for component state.
- Inputs and outputs: `input()`, `input.required()`, `model()`, `output()`. No `@Input()` / `@Output()` decorators.
- Dependencies with `inject()`, not constructor parameters.
- Templates: built-in control flow `@if`, `@for (x of xs; track x.id)`, `@switch`, `@let`. No `*ngIf`, `*ngFor`, `ngClass`, `ngStyle`; use `[class.x]` and `[style.x]`.
- Host bindings in the `host: {}` object, not `@HostBinding` / `@HostListener`.
- Template in a separate `.html` file when it has more than ~10 lines; inline otherwise.
- Routes are lazy: `loadComponent` / `loadChildren`. Route params arrive as inputs (`withComponentInputBinding()` is on).
- Every route has a `canMatch` guard on itself or a parent: `publicGuard`, `guestGuard`, `authGuard`, `featureGuard(flag)` from `@myapp/auth/data-access` (`apps/web/src/app/app.routes.spec.ts` fails otherwise). A new feature behind a backend flag: add the property to `FeatureFlagsConfiguration` (backend) and the name to `FeatureFlag` (`@myapp/shared/data-access-feature-flags`); in templates use `inject(FeatureFlags).enabled(flag)`. Signed-in users never see guest options: public layouts read `VISITOR`.
- Forms: **Signal Forms** (`@angular/forms/signals`): a `signal()` (or `linkedSignal()`) model, `form(model, schema, { submission: { action } })`, `<form [formRoot]="form">`, `[formField]="form.email"` (works with zard inputs too), `form().submitting()` for the button. Validation rules are a Zod Mini schema applied with `validateStandardSchema(path, schema)`; messages are translation keys (`message('auth.errors.x')`), shown with `fieldErrorKey(form.x(), isAuthKey, fallback)`. Cross-field rules: `validate(path.a, ({ value, valueOf }) => ...)`. Server field errors: return them from the submit action (`{ kind: 'server', fieldTree: form.email, message: key }`). No Reactive Forms / ngModel in new code.
- Selector prefix `app-` in apps, the lib's prefix in libs (see the lib's `project.json`).
- Accessibility: real `<button>` / `<a href>`, `<label for>`, `aria-label` on icon-only buttons, visible focus. The template linter enforces part of this.

## Texts (i18n) and types

- No UI text in templates or TS: every string comes from Transloco JSON. Shared texts: `libs/shared/util-i18n/src/i18n/{pl,en}.json`; texts of a view: `libs/<scope>/<feature>/src/i18n/{pl,en}.json`, registered on its route with `provideI18nScope('<scope>', { pl: () => import('../i18n/pl.json'), en: () => import('../i18n/en.json') })`. Keep PL and EN keys identical (a `translations.spec.ts` checks it).
- Templates: `<ng-container *transloco="let t">` and full keys `t('<scope>.group.key')`. TS: `TranslocoService.translate(key)`. Type keys with `CommonKey` / the feature's `<Scope>Key` (`ScopedKey<'scope', typeof pl>`). Route titles are `TitleKey` (`titles.*` in the common JSON).
- Route paths in English, from `APP_PATHS` (`@myapp/shared/util-models`).
- Strong typing: shared types in `libs/shared/util-models`; explicit unions and interfaces, type guards instead of casts. No `as const`, `as X` or `satisfies` tricks.
- Tests: `provideI18nTesting({ <scope>: <scopePl> })` from `@myapp/shared/util-i18n/testing`; assert on the Polish texts.

## Data and state

- **Server data → TanStack Query** (`@tanstack/angular-query`, client from `createQueryClient()` in `@myapp/shared/util-config`: 1 min stale time, no retries of 4xx). In data-access: an API service returning promises, a typed key factory (`authQueryKeys`) and `queryOptions(...)`; components/stores read with `injectQuery(() => options)`, change with `injectMutation` or update the cache (`setQueryData`). Do not cache server data by hand in signals.
- **API responses → Zod Mini** (`import * as z from 'zod/mini'`, never `import { z } from 'zod'`: the full build adds ~450 kB). Parse every response (`schema.parse(body)`); types come from `z.infer`.
- **Global client state → NgRx SignalStore** (`@ngrx/signals`) with the Events plugin (Redux style): `eventGroup` → `withReducer(on(...))` → effects in `withHooks`/`withEventHandlers`. Components dispatch with `injectDispatch(events)` and read signals from the store. Shared stores live in `libs/shared/state` (tag `type:state`, e.g. `PreferencesStore`: theme, language); domain stores in their data-access lib (e.g. `AuthStore`, which dispatches `authEvents`). Export `type X = InstanceType<typeof X>` next to each store.
- Local component state stays in plain signals.

## Styling

- Tailwind utility classes in templates. Colors, radius and fonts only through theme tokens (`bg-background`, `text-muted-foreground`, `bg-primary`, `border-border`, `rounded-lg`...). Never hex/rgb values in components; if a color is missing, add a token (skill `theme`).
- UI building blocks come from zard/ui (skill `zard-ui`). Check there first before writing a button, input, dialog...
- Component `.css` files only for what Tailwind cannot express.

## Finish

Run the checks from the `testing` skill (lint, test, build) for the affected projects.
