# MyApp backend

.NET 11 microservices behind a YARP Gateway (`microservices/`), unit tests in `microservices-tests/`, CI in `.github/`. The Angular frontend (Nx) is in `frontend/`, in this same git repo (one repo for both since commit `5a77470`), with its own `.claude/`; frontend commits use the same Conventional Commits with an Nx-project or `frontend` scope.

## Commands (repo root)

```bash
dotnet build MyApp.sln
dotnet test MyApp.sln
dotnet run --project microservices/X/X.Api --no-launch-profile --urls http://localhost:<port>
dotnet ef migrations add <Name> --project X.Infrastructure --startup-project X.Api --output-dir DAL/Migrations   # in microservices/X
```

## Skills (read the matching one before working)

Start every backend task with the `backend` skill: it gives the work order and names the skill for each step. When a skill is added, renamed or removed, update this table and `backend/SKILL.md`.

| Skill                  | When                                                                         |
| ---------------------- | ---------------------------------------------------------------------------- |
| `backend-sync`         | `.fr-tech-backend/` changed, backend for a new mockup                        |
| `backend-architecture` | any C# code: layers, CQRS, typing rules, Shared, config, secrets, new service |
| `backend-api`          | endpoints, request/response records, error codes, validation, PL/EN messages |
| `backend-data`         | entities, EF configurations, repositories, migrations                        |
| `backend-messaging`    | internal HTTP between services, RabbitMQ/MassTransit, SignalR                |
| `backend-testing`      | unit tests, live checks in Docker, checks before finishing                   |

## Working with the frontend agent

`.claude/handoff/HANDOFF.md` is the shared board of the backend and frontend sessions: function status per side, contract changes, shared decisions, notes for the designer. Read it before work driven by a mockup, update it after any change the frontend consumes. The design folders `microservices/.fr-tech-backend/` and `frontend/.fr-tech-design/` are generated from the design canvas: read-only.

## Rules

- Backend first, frontend second: an endpoint is done when its HANDOFF contract entry exists.
- Commit messages: Conventional Commits, `type(scope): opis` (scope = service name, `backend`, `ci`, `deps`, `docs`). Commit only when the user asks; branch `develop`, PR to `prod` publishes images.
- New key in any `appsettings.json` / `sharedSettings.json` = a GitHub secret change: record it in PODSUMOWANIE "Do zrobienia".
- Project state, history and the to-do list: `.claude/notes/PODSUMOWANIE.md` (loaded via `CLAUDE.local.md`), finished work in `.claude/notes/HISTORIA.md`.
