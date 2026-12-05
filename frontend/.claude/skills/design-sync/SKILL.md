---
name: design-sync
description: Use when the FR-TECH design in .fr-tech-design/ changed (CHANGELOG.md entry, SPEC.md, mockups, theme CSS, assets) and the web app must catch up, or when asked to "implement the design changes", "sync the app with the design", "zaktualizuj aplikację wg designu", "co się zmieniło w makietach", or to continue building screens from SPEC.md.
---

# Design sync (`.fr-tech-design/` → app)

Brings the app in line with the design **one change at a time**. `.fr-tech-design/` is overwritten automatically from the design canvas (its `README.md`), so new design usually arrives as uncommitted files. Source of change: `.fr-tech-design/CHANGELOG.md` entries newer than the last synced one, detailed by the git diff since the baseline commit. Source of rules: the `frontend` skill (work order and which skill owns each step) and the skills it names. This skill only finds what changed, maps it to code, and keeps the sync record.

State lives in `.claude/notes/DESIGN-SYNC.md`: the **baseline** (last implemented CHANGELOG entry + the commit of `.fr-tech-design/` it was diffed against), the frontend-only **decisions** that override SPEC (English paths, Transloco texts...), and the **log**. Shared state with the backend agent lives in `../.claude/handoff/HANDOFF.md`: the board (what the backend has done), the **API contract changes**, decisions both sides follow, and "Uwagi do designu". Read both first, every time.

## 1. Find the changes

1. `CHANGELOG.md` (newest on top): every entry above the "Last entry" from DESIGN-SYNC.md is pending. Each bullet names the SPEC section and mockups it touches.
2. The diff gives the details and catches what the changelog left out:

```bash
# run in frontend/; BASE = "Commit" from DESIGN-SYNC.md
git diff --stat BASE -- .fr-tech-design        # committed + working tree
git status --porcelain -- .fr-tech-design      # untracked = new mockups, new files
git diff BASE -- .fr-tech-design/SPEC.md       # then each changed file
```

3. HANDOFF: every contract entry and board row without `F: done` is pending too (kind **behavior** or **screen**), even when the design did not change.

No pending entry, no diff and no pending HANDOFF item → the app is in sync; say so and stop. A diff with no changelog entry → still an item (mark its source "diff only"). When the user names a change that neither shows (a mockup sent in chat, a verbal rule), treat it as one more item.

## 2. Build the change list

Turn the diff into items, one per user-visible effect, each with its **kind**, **source** (file + section) and **target** (from the map below). Write the list in the reply before touching code.

| Kind     | Typical diff                                 | Target                                                                                  | Skill route (frontend §1)                 |
| -------- | -------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------- |
| token    | `theme/fr-tech-theme.css`, `Palette.dc.html` | `libs/shared/theme/src/tokens/*.css`, `tailwind/theme.css`                              | `theme`                                   |
| asset    | `assets/*.svg`                               | `apps/web/public/`, `LogoComponent` (`libs/shared/ui/src/lib/brand`)                    | `theme`, `seo` (favicon)                  |
| text     | changed copy in a mockup or SPEC             | `libs/<scope>/<feature>/src/i18n/pl.json` + `en.json` (shared: `libs/shared/util-i18n`) | `angular-component` → `testing`           |
| layout   | markup/classes/spacing in an existing mockup | the feature lib of that view (map below)                                                | `angular-component` → `zard-ui` → `theme` |
| behavior | SPEC rule: validation, routing, state, a11y  | the feature / data-access lib                                                           | `angular-component` → `testing`           |
| screen   | new mockup or new row in SPEC §4             | new feature lib + route in `apps/web/src/app/app.routes.ts`                             | "New screen" row: `nx-library` first      |

Mockup → code:

| Mockup                                                              | Route (actual)                                                          | Lib                                                                                                           |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Landing.dc.html`                                                   | `/`                                                                     | `libs/marketing/feature-landing`                                                                              |
| `About.dc.html`                                                     | `/cv`                                                                   | `libs/marketing/feature-cv`                                                                                   |
| `Login.dc.html`                                                     | `/login`, `/register`                                                   | `libs/auth/feature-auth` (+ `auth/data-access`)                                                               |
| `Main.dc.html`, `MobileMenu`                                        | `/app/:module`                                                          | `libs/dashboard/feature-shell`                                                                                |
| navbar / footer in any mockup                                       | public layout                                                           | `libs/shared/ui-layout` (`navbar`, `footer`)                                                                  |
| `Logo.dc.html`                                                      | —                                                                       | `libs/shared/ui/src/lib/brand`                                                                                |
| `Palette.dc.html`                                                   | —                                                                       | `libs/shared/theme`                                                                                           |
| `Notif*` (panel, landing, mobile)                                   | bell in every top bar                                                   | `libs/notifications/feature-bell` (+ `notifications/data-access`), slot `HEADER_ACTIONS` (`shared/ui-layout`) |
| `ForgotPassword*`, `ConfirmEmail*`, `ResetPassword*`, „Link wygasł” | `/forgot-password`, `/confirm-email`, `/reset-password`, `/unsubscribe` | `libs/auth/feature-auth`                                                                                      |
| `GearPanel`, `GearMobile`, `Preferences*`                           | gear, `/app/preferences`                                                | `libs/dashboard/feature-shell` (`gear-menu`, `preferences-page`), sync: `auth/data-access` `PreferencesSync`  |
| `Snackbar*`                                                         | — (whole app)                                                           | `libs/shared/state` (`SnackbarStore`), `libs/shared/ui` (`SnackbarHost`), `apps/web/src/app/errors`           |
| `Splash*`, `SplashError*`                                           | app start                                                               | `apps/web/src/index.html`, `apps/web/src/app/splash.ts`                                                       |

A mockup or route not in this table → add the row here in the same change.

An item that needs an API: when its HANDOFF board row is not `B: done`, build the UI on a mock, add or keep the row with `B: todo`, and tell the backend session (`SendMessage`, pointing at the row); the Zod schema waits for the contract entry.

For every item, check the **Decisions** in `DESIGN-SYNC.md` and HANDOFF. A decision wins over SPEC and the mockup (e.g. SPEC says `/logowanie`, the app keeps `/login`; mockup text goes to `pl.json` and gets an English twin in `en.json`, never into the template). An item that contradicts a decision, or that SPEC leaves open (no backend for it, two readings of a rule), is a **question**: list it, ask, and do the other items meanwhile.

## 3. Implement, one item per pass

Order: token → asset → text → layout → behavior → screen (lower layers first, so screens are built on the final tokens). For each item:

1. Load the skills of its route and follow the `frontend` work order (§2) for the steps the item touches.
2. Read the changed mockup part in context (`.dc.html` is reference only: never copy its `{{ }}`, `<sc-for>`, `<sc-if>`, `<x-dc>` syntax).
3. Change the code; add or update the spec that would fail without the change (a text change: the PL/EN key-parity test covers it; layout/behavior: component or e2e test).
4. `npx nx affected -t lint test build typecheck`; route or layout change → `npm run e2e` too. Fix before the next item.
5. One line in the reply: item → files changed → checks result. Go on to the next item without waiting, unless the user asked to approve each stage.

After the last item: `npm run check` (all green, or report the failures with output), then look at the changed views at 390 / 768 / 1440 px in light and dark when a layout or token changed.

## 4. Record

In `.claude/notes/DESIGN-SYNC.md`:

- **Baseline** → "Last entry" = the newest CHANGELOG heading now implemented. "Commit" moves only once the implemented design files are committed (`git log -1 --format=%h -- .fr-tech-design`); until then the next run sees the same diff, and "Last entry" tells it which part is done. Offer the user to commit `.fr-tech-design/` together with the code.
- **Decisions** → every new answer the user gave to a question from §2 that only the frontend follows; an answer the backend must follow too goes to HANDOFF "Decyzje" instead.
- **Log** → date, baseline from → to, items done, items left open (with the reason).

In `../.claude/handoff/HANDOFF.md`: `F: done (date)` on the board rows and contract entries implemented; SPEC/mockup errors found on the way in "Uwagi do designu" (the designer fixes them on the canvas; `.fr-tech-design/` is never edited).

Then `.claude/notes/PODSUMOWANIE.md` (CLAUDE.local.md rule) and any skill whose rule changed. Commit only when the user asks.

## Common mistakes

| Mistake                                                                    | Instead                                                               |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Re-implementing the whole SPEC on every run                                | Only the diff since the baseline; the rest is already built           |
| Following SPEC paths/texts literally                                       | Apply Decisions first: English paths, Transloco keys PL + EN          |
| Pasting mockup hex values into a component                                 | New color → token in `semantic.css` + `tailwind/theme.css` (`theme`)  |
| Editing zard code in `libs/shared/ui/src/lib/components` to match a mockup | Wrap it or pass classes (`zard-ui`)                                   |
| Moving the baseline before checks pass                                     | Baseline moves only after `npm run check` is green                    |
| Stopping after the first item to ask "dalej?"                              | Continue through the list; stop only for a question                   |
| Zod schema copied from a SPEC API table                                    | Write it from the HANDOFF contract entry and the C# record it names   |
| Fixing SPEC text in `.fr-tech-design/` or noting it only in DESIGN-SYNC    | HANDOFF "Uwagi do designu": the folder is overwritten from the canvas |
