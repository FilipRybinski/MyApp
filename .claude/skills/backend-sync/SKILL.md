---
name: backend-sync
description: Use when the FR-TECH backend spec in microservices/.fr-tech-backend/ changed (new BACKEND-CHANGELOG.md entry, BACKEND-FR-TECH.md) or a new mockup needs backend support, or when asked to "implement the design changes on the backend", "co nowego dla backendu", "zrób backend pod makiety", or to continue backend work from BACKEND-FR-TECH.md.
---

# Backend sync (`.fr-tech-backend/` → microservices → HANDOFF)

Brings the backend in line with the spec **one change at a time**, then hands the contract to the frontend. `.fr-tech-backend/` and `frontend/.fr-tech-design/` are overwritten from the design canvas: read them, never edit them; what is wrong in them goes to HANDOFF "Uwagi do designu".

State lives in `.claude/notes/BACKEND-SYNC.md` (baseline, backend-only decisions, log) and the shared `.claude/handoff/HANDOFF.md` (board, contract, shared decisions). Read both first, every time.

## 1. Find the changes

1. `BACKEND-CHANGELOG.md` (newest on top): every entry above "Last entry" in BACKEND-SYNC.md is pending.
2. Details: the referenced sections of `BACKEND-FR-TECH.md`, and for screens the matching `frontend/.fr-tech-design/SPEC.md` section and mockup (what the user sees decides which fields and errors exist).
3. Compare with the code (`microservices/`) and with HANDOFF: an item already done or decided differently is not pending.

No pending entry → say the backend is in sync and stop.

## 2. Build the change list

One item per endpoint, entity or message, each with **source** (changelog entry + section), **target** (service, layer) and **route** (row in the `backend` router). Write the list in the reply before touching code. Add a HANDOFF board row per user-visible function with `B: todo`.

An item that contradicts a HANDOFF decision, is listed in BACKEND-FR-TECH "Pytania otwarte", or that the spec leaves open is a **question**: ask the user (all questions in one go), do the other items meanwhile, record each answer in HANDOFF "Decyzje" (shared) or BACKEND-SYNC "Decyzje" (backend-only).

## 3. Implement, one item per pass

Order: contracts and data → use cases → integration → Gateway/config. For each item follow the `backend` work order (it names the skill per step), then:

- `dotnet build` the touched projects and `dotnet test` the service; fix before the next item.
- One line in the reply: item → files → checks.
- HANDOFF: contract entry ("Zmiany kontraktu") and `B: done (date)` on the board.

After the last item: the full "Before finishing" of `backend-testing`, including the live flow of each new endpoint.

## 4. Record and hand off

- `BACKEND-SYNC.md`: "Last entry" = newest changelog heading now implemented; log line (date, entries, items done, items open with reason).
- HANDOFF: spec errors found on the way → "Uwagi do designu"; questions still open → "Otwarte".
- `.claude/notes/PODSUMOWANIE.md` (CLAUDE.local.md rule), including new secrets and config keys.
- `SendMessage` to the `frontend-*` session (find it with `ListAgents`): one line per contract entry, pointing at HANDOFF. When no frontend session runs, HANDOFF alone carries it.

## Common mistakes

| Mistake                                                        | Instead                                                                      |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Editing `BACKEND-FR-TECH.md` or `SPEC.md` to match the code    | The change is lost at the next canvas sync: write it in HANDOFF              |
| Contract only in the chat message to the frontend              | HANDOFF entry first; the message only points at it                           |
| Field names copied from the spec when the code already differs | The code and HANDOFF decide; the spec difference goes to "Uwagi do designu"  |
| Guessing an open question                                      | Ask; implement the other items meanwhile                                     |
| Moving the baseline before tests pass                          | Baseline moves after "Before finishing" is green                             |
