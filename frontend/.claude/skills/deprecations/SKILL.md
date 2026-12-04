---
name: deprecations
description: Audit and fix deprecated things in the frontend - @deprecated APIs (Angular, TanStack, RxJS, DOM), deprecated npm packages, config options (tsconfig, Nx, Husky), legacy Angular patterns and Tailwind v3 classes. Use when asked for a deprecation audit, when a build, test, lint or npm install prints "deprecated", or after upgrading a dependency.
---

# Deprecation audit

An **audit** goes through every source below, fixes what is ours, and reports the rest. Work from `frontend/`.

## 1. Collect

Run all sources, write every finding down with file and line before fixing anything.

1. **Deprecated APIs (lint).** `@typescript-eslint/no-deprecated` is on (root `eslint.config.mjs`, typed linting), so `npx nx run-many -t lint --skip-nx-cache` lists every use of a `@deprecated` symbol with its replacement in the message.
2. **Tool output.** `npx nx run-many -t build test lint typecheck --skip-nx-cache > <scratchpad>/all.log 2>&1`, then search the log for `deprecat`, `will be removed`, `no longer`, `obsolete`, `legacy`.
3. **npm packages.** `node .claude/skills/deprecations/npm-deprecated.mjs`. For a transitive one, `npm ls <package>` names the dependency that brings it.
4. **Legacy Angular patterns** (not always `@deprecated`, but replaced by the project's rules, skill `angular-component`). Search `apps/` and `libs/` outside vendored zard code (`libs/shared/ui/src/lib/{components,core,services,utils,blocks}`) for: `@Injectable(`, `*ngIf`, `*ngFor`, `[ngClass]`, `[ngStyle]`, `@Input(`, `@Output(`, `@HostBinding`, `@HostListener`, `standalone: true`, `changeDetection:`, `APP_INITIALIZER`, `ENVIRONMENT_INITIALIZER`, `BehaviorSubject`, `FormGroup`, `FormControl`, `ngModel`, constructor parameter injection, `RouterTestingModule`, `HttpClientTestingModule`.
5. **Tailwind v3 classes** (removed in v4): `flex-shrink-*`, `flex-grow*`, `*-opacity-*` (`bg-opacity-50` → `bg-black/50`), `overflow-ellipsis`, `decoration-slice` / `decoration-clone`, `@tailwind` directives.
6. **Config.** `tsconfig*.json`: `baseUrl`, `moduleResolution` `node` / `node10`, `ignoreDeprecations`, `downlevelIteration`, `target` below `es2022`. `.husky/*`: the v8 lines (`#!/usr/bin/env sh`, `. "$(dirname -- "$0")/_/husky.sh"`). `nx.json`: anything `nx report` or the Nx docs (nx-mcp `nx_docs`) mark as deprecated.

## 2. Fix

- **Use the replacement the deprecation names** (lint message, `@deprecated` JSDoc in the package's `.d.ts`, release notes). Check the replacement keeps the behaviour: read its docs (angular-cli MCP `search_documentation`, nx-mcp `nx_docs`, the `.d.ts`), not memory. Example: TanStack `ensureQueryData(opts)` became `query({ ...opts, staleTime: 'static' })`; Angular's `withFetch()` is dropped, Fetch is the default backend.
- **Tests carry the behaviour.** An existing spec covering the changed code must still pass unchanged; without one, write it first (skill `testing`).
- **Vendored zard code is not edited** (CLAUDE.md): report its deprecations, or update the component with `npx zard-cli add <name> --overwrite` when the user agrees.
- **A transitive npm package** comes from a dependency's choice: report it with the chain from `npm ls`. Update the parent if a newer version drops it; add `overrides` only when the user asks.
- **A justified exception** stays with a reason the next reader understands:
  ```ts
  // Deprecated, but Angular CDK BreakpointObserver still calls them.
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  addListener: () => undefined,
  ```
- **Upgrading framework versions** is a migration (`npx nx migrate latest`, skill `nx-workspace`), not this audit. Recommend it when a deprecation is fixed only by an upgrade.
- Update docs that mention the old API (`.claude/skills`, `.claude/notes`, `README.md`).

## 3. Done when

- Every finding from step 1 is fixed, or listed as left with its reason (vendored, transitive, needs an upgrade).
- Lint reports no `no-deprecated` errors, and the tool log from step 1.2 has no deprecation line you can fix.
- `npm run check` passes; `npx nx e2e web-e2e` when a changed API is on a user flow (HTTP, routing, auth, forms).
- Report as a table: finding, where, fix or reason left.
