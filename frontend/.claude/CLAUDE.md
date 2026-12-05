# MyApp frontend

Nx monorepo with an Angular 22 web app for the MyApp project (the .NET microservices backend lives in `../microservices`).

## Stack

- Angular 22.3 (standalone, zoneless, signals, Signal Forms), Angular CDK
- State: TanStack Query (server data cache), NgRx SignalStore + Events (global state), Zod Mini (API contracts, form schemas), Transloco (i18n, JSON per view)
- Nx 24 (integrated workspace, `tsconfig.base.json` paths, no npm workspaces)
- zard/ui (shadcn-style components, source in `libs/shared/ui`) + Tailwind CSS v4 (configured in CSS)
- Vitest 4 (unit/component), Playwright (e2e), ESLint 10 (flat config, no type assertions), Prettier 3 (+ Tailwind class sorting), Husky (pre-commit: lint-staged; commit-msg: Commitlint, Conventional Commits; pre-push: Dependency Cruiser + Knip)
- TypeScript 6, Node 24 LTS (`.nvmrc`)

## Commands

Run tasks through Nx (`npx nx ...` or the npm scripts), never the underlying tools directly.

```bash
npm start                      # dev server: http://localhost:4200
npm run check                  # format + lint + test + build + typecheck + deps + knip, all projects
npm run deps                   # Dependency Cruiser: cycles, orphans, imports across libs (.dependency-cruiser.cjs)
npm run knip                   # Knip: unused files, exports, dependencies (knip.config.ts)
npm run format                 # Prettier on the whole workspace
npx nx affected -t lint test build typecheck
npm run e2e                    # Playwright, starts the dev server itself
npx zard-cli add <component>   # add a zard/ui component
```

## Structure

```
apps/web            app shell (routes, config, layout)
apps/web-e2e        Playwright e2e
libs/shared/ui      zard/ui components (@zard/*) + public API (@myapp/shared/ui)
libs/shared/theme   design tokens and all global CSS (entry: src/index.css)
libs/shared/state   global client state (NgRx SignalStore + events: preferences, snackbar), tag type:state
libs/notifications  notification bell (data-access + feature-bell), plugged into top bars via HEADER_ACTIONS
libs/shared/data-access-feature-flags  backend feature flags, loaded at start (FeatureFlags; featureGuard in auth/data-access)
```

New code goes into libraries split by domain and type (feature / ui / data-access / util); the app stays thin. Module boundaries are enforced by ESLint tags.

## Skills (read the matching one before working)

Start every frontend task with the `frontend` skill: it gives the work order and says which of the skills below to load at each step. When a skill is added, renamed or removed, update both this table and `frontend/SKILL.md`.

| Skill                                                       | When                                                  |
| ----------------------------------------------------------- | ----------------------------------------------------- |
| `angular-component`                                         | any Angular code: components, services, routes, forms |
| `zard-ui`                                                   | any UI element; adding/updating zard components       |
| `theme`                                                     | colors, dark mode, fonts, applying a design           |
| `nx-library`                                                | where code belongs, creating/moving libraries         |
| `testing`                                                   | writing tests, and the checks before finishing        |
| `seo`                                                       | public pages/routes, meta tags, prerender, sitemap    |
| `gsap`                                                      | animations, scroll reveal, links to page sections     |
| `performance`                                               | lag, FPS drops, slow start/navigation, bundle size    |
| `deprecations`                                              | deprecation audit, "deprecated" warnings, upgrades    |
| `design-sync`                                               | `.fr-tech-design/` changed: implement the diff        |
| `nx-generate`, `nx-run-tasks`, `nx-workspace`, `nx-plugins` | Nx generators, tasks, workspace questions             |

MCP servers (`.mcp.json`): `angular-cli` (Angular docs and best practices), `nx-mcp` (workspace graph, Nx docs), `zard-ui` (component list, docs, install).

## Rules

- Commit messages: Conventional Commits, `type(scope): opis` (scope = Nx project or frontend/backend/ci/deps/docs/design/release/repo), checked by Commitlint.
- No unused exports or files (Knip): do not export what no other file imports.

- Colors only through theme tokens; no hex values or Tailwind palette colors in components.
- Do not edit vendored zard/ui code in `libs/shared/ui/src/lib/{components,core,services,utils}`; wrap it instead.
- Every route declares access with a guard on itself or a parent: `publicGuard`, `guestGuard`, `authGuard` or `featureGuard(flag)` (`@myapp/auth/data-access`); `app.routes.spec.ts` checks it. Flags live only in the backend FeatureFlags service.
- Every new feature comes with tests; `npm run check` must pass before work is reported as done.
- UI texts are Polish unless stated otherwise.
- Backend errors go to the snackbar through `apiErrorInterceptor`; a request whose 4xx the UI shows itself passes `errorToast('unexpected')`, a background request `errorToast('none')` (`@myapp/shared/util-config`).

## Working with the backend agent

`../.claude/handoff/HANDOFF.md` (`Y:\MyApp\.claude\handoff\HANDOFF.md`) is the shared board of the backend and frontend sessions: function status per side, **API contract changes**, shared decisions, notes for the designer. The backend implements first and writes the contract there; Zod schemas follow that entry and the C# records it names, not SPEC tables. Read it before work driven by a mockup or the API, update the F column after.

## Design

The folder `.fr-tech-design/` (tracked in git since 2026-12-04) holds the FR-TECH design: `SPEC.md` (requirements and work order), `PROMPT.md` (how to work on it), `theme/fr-tech-theme.css`, `assets/`, `mockups/` (reference only, not code). Read `SPEC.md` first when building app screens. It is reference material, not app code: copy assets (logo, favicon) into the app when needed, but do not import from it.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->
