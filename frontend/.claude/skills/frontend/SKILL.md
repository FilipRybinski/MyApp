---
name: frontend
description: Entry point for any frontend work in MyApp (frontend/) - a new screen, feature, component, route, form, API integration, refactor, bug fix or review. Gives the work order and says which project skills to load at each step. Use at the start of a frontend task, before the specific skills.
---

# Frontend in MyApp

A **router**: it orders the work and names the skill that owns each step. The rules live in those skills and in `frontend/.claude/CLAUDE.md` (stack, commands, global rules); read them there, not from memory.

## 1. Pick the route

Match the task to a row, load every skill in the row, then follow the work order (section 2) for the steps the task touches.

| Task                                                 | Skills, in order                                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------- |
| New screen / page / route                            | `nx-library` → `angular-component` → `zard-ui` → `theme` → `seo` (public) → `testing` |
| New component in an existing lib                     | `angular-component` → `zard-ui` → `testing`                                           |
| Form (login, register, settings...)                  | `angular-component` (Signal Forms, Zod Mini) → `zard-ui` → `testing`                  |
| Backend API integration, server data                 | `nx-library` (data-access) → `angular-component` (TanStack Query, Zod) → `testing`    |
| Global client state (theme, language, session)       | `angular-component` (NgRx SignalStore + Events) → `testing`                           |
| Applying FR-TECH design, colors, fonts, dark mode    | `.fr-tech-design/SPEC.md` → `theme` → `zard-ui`                                       |
| Design changed (`.fr-tech-design/` diff, new mockup) | `design-sync` (it routes each change back to this table)                              |
| Animation, scroll reveal, link to a page section     | `gsap` → `performance` → `testing`                                                    |
| Public page head: titles, meta, sitemap, prerender   | `seo` → `testing`                                                                     |
| Slow / janky app, bundle budget warning              | `performance`                                                                         |
| "deprecated" in a log, dependency upgrade            | `deprecations` → `nx-workspace` (migrations)                                          |
| Moving code, new domain, "where does this go?"       | `nx-library` → `nx-generate`                                                          |
| Running or debugging a task, failing nx command      | `nx-run-tasks` / `nx-workspace`                                                       |
| New Nx plugin or framework support                   | `nx-plugins`                                                                          |
| Failing test                                         | `testing` (+ the skill of the code under test)                                        |

No row fits: take the closest one and say which you chose.

## 2. Work order

Each step ends on its **done** line.

1. **Spec and handoff.** For an app screen, read its section in `.fr-tech-design/SPEC.md` (routing §4, responsiveness §5, accessibility §6, work order §7), look at the matching mockup in `.fr-tech-design/mockups/`, and read `../.claude/handoff/HANDOFF.md` (board, contract changes, decisions: they win over SPEC). Done: you can name the route, the layout it sits in, the states (loading, empty, error, light/dark, mobile), the texts it shows, and whether the backend part is `B: done`; when it is not, the screen is built on a mock and the gap is a HANDOFF row.
2. **Placement** (`nx-library`). Decide the lib by domain and type; create it with `nx-generate` when it does not exist. Done: every new file has a lib whose tags allow the imports it needs.
3. **Data** (`angular-component`, Data and state). Zod Mini schema for every response, written from the HANDOFF contract entry and the C# record it names (field names, optionality, error codes); API service + query keys + `queryOptions` in data-access, store only for global client state. Done: components read server data only through `injectQuery` / `injectMutation`, and every error code from the entry has a translated message.
4. **UI** (`angular-component` + `zard-ui` + `theme`). Look up each zard component's API before using it; colors only through tokens; texts in Transloco JSON (PL and EN). Done: no raw text, hex or palette color in the new templates, and both themes and the mobile width look right.
5. **Motion and public pages**, when the screen has them: `gsap` for animation, `seo` for a public route. Done: reduced motion shows the content without tweens; a public route has its title, description and sitemap entry.
6. **Tests** (`testing`). Unit/component specs for the new behaviour; e2e when a route or user flow changed. Done: every new component, service, store and route has a spec that fails without the change.
7. **Verify** (`testing`, Before finishing). Run `npm run check`, plus `npx nx e2e web-e2e` for route or flow changes. Done: all green, or failures reported with their output.
8. **Record.** Update `.claude/notes/PODSUMOWANIE.md` after a larger change (CLAUDE.local.md), and any skill whose rule the work changed. In HANDOFF: `F: done (date)` on the board and the contract entry, spec errors in "Uwagi do designu", a backend gap as a new row with `B: todo` (and a `SendMessage` to the backend session pointing at it). Done: no skill describes the old behaviour, and the HANDOFF board matches the code.

## 3. Tools beside the skills

- **angular-cli MCP**: `get_best_practices` before writing Angular code, `search_documentation` for Angular APIs.
- **nx-mcp**: project graph, targets, `nx_docs`.
- **zard-ui MCP**: `search-components`, `get-component-docs`, `get-audit-checklist` before reporting UI work done.

## 4. Keeping this router current

This file is the map of the frontend skills. When a skill is added, renamed or removed in `.claude/skills/`:

- add, rename or remove it in the table in section 1, in every row whose task it serves, and in the work order step it belongs to;
- keep the rules in the skill itself; this file only names it and says when.
