---
name: backend-testing
description: Testing the MyApp backend - xunit unit tests with hand-written fakes in microservices-tests/, live end-to-end checks against Postgres, RabbitMQ and Redis in Docker, and the checks to run before reporting backend work as done. Use when writing backend tests, when one fails, or before finishing a backend change.
---

# Backend testing

## Unit tests

- Project per service: `microservices-tests/MyApp.X.Tests.Unit` (xunit 2.9, `net11.0`). `Fakes.cs` holds in-memory fakes of repositories and outside systems (`FakeUserRepository`, `FakeMailerClient`, ...): extend them, no mocking library.
- Time: `FakeTimeProvider` (`Microsoft.Extensions.Time.Testing`). Options: `Options.Create(new XConfiguration { ... })`. Logger: `NullLogger<T>.Instance`.
- One test class per use case or rule set (`SignUpTests`, `PreferencesTests`); test names are sentences (`Password_without_a_digit_is_rejected`).
- Cover: every validator rule (code and field, `[Theory]` for boundaries), every handler branch and exception, every entity method. Assert error codes, not message texts.
- Validators are `internal`: the tested project declares `<InternalsVisibleTo Include="MyApp.X.Tests.Unit" />` in its csproj (add it when a new project needs testing).

```bash
dotnet test microservices-tests/MyApp.X.Tests.Unit      # one service
dotnet test MyApp.sln                                   # all (from the repo root)
```

## Live end-to-end

Run when HTTP, the database or messaging changed. Containers are throw-away: start, test, remove.

```bash
docker run -d --name t-pg  -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:17
docker run -d --name t-rmq -p 5672:5672 rabbitmq:4          # when messaging is involved
docker run -d --name t-redis -p 6379:6379 redis:8           # when the Gateway cache is involved
export ASPNETCORE_ENVIRONMENT=Development RabbitMqConfiguration__Host=localhost
dotnet run --project microservices/X/X.Api --no-launch-profile --urls http://localhost:<port> > <scratchpad>/x.log 2>&1 &
```

- Ports: the dev ports in `backend-architecture` (other services call each other on those URLs). Start every service the flow touches (sign-up needs Identity + ActionTokens + Mailer).
- Mailer in Development writes `.eml` files to `Mailer.Api/mail-pickup/` instead of sending: read links and tokens from there.
- psql from Bash with a heredoc (`docker exec -i t-pg psql -U postgres -d MyAppX <<'SQL'`); PowerShell strips the double quotes Postgres identifiers need.
- Exercise the flow with `curl`, in both languages (`Accept-Language: pl` / `en`) for anything with messages, plus each error the screen shows. A larger scenario goes in a script in the scratchpad.
- Afterwards: `grep -E "fail:|crit:"` the logs (must be empty), stop the processes you started (by port), `docker rm -f` the containers.

## Before finishing

1. `dotnet build MyApp.sln` from the repo root: 0 errors, no new warnings in the files you touched. When another session's running services lock DLLs (MSB3021), build the changed projects one by one and say so.
2. `dotnet test MyApp.sln`: all green.
3. Live check above when HTTP, DB or messaging changed; migration Up/Down/Up check (`backend-data`) when a migration was added.
4. `docker build -f microservices/X/X.Api/Dockerfile .` when a project reference, package or Dockerfile changed.

Done: each step green, or the failure reported with its output. Report what was checked and what was not (e.g. real SMTP).
