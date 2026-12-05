---
name: backend-architecture
description: Architecture and coding rules of the MyApp .NET microservices - services and their responsibilities, the Api/Application/Core/Infrastructure layers and allowed references, the CQRS use-case pattern, Shared, DI, options, typing rules, configuration, secrets and deploy. Use when writing or reviewing backend C# code, deciding where code belongs, adding a service, config value, secret or Gateway route.
---

# Backend architecture

## The system

.NET 11 microservices behind a YARP **Gateway**; each service owns its Postgres database and talks to others only through internal HTTP (`InternalClient`) or RabbitMQ (MassTransit). The browser sees only the Gateway (`/{Service}/...`), authenticated by the `token` cookie.

| Service          | Owns                                                                                  | Reached by                         |
| ---------------- | ------------------------------------------------------------------------------------- | ---------------------------------- |
| **Gateway**      | routing, CORS, output cache (Redis)                                                   | browser                            |
| **Identity**     | accounts, sign-in (JWT cookie), e-mail confirmation, password reset, preferences      | Gateway `Identity/`, internal HTTP |
| **ActionTokens** | one-time / reusable / timed tokens (only SHA-256 stored)                              | internal HTTP only                 |
| **Mailer**       | e-mail rendering (Handlebars, PL/EN) and SMTP delivery                                | internal HTTP, RabbitMQ            |
| **Notification** | notification bell, messages, SignalR hub, e-mail throttling                           | Gateway, RabbitMQ                  |
| **FeatureFlags** | global flags from configuration; the frontend loads them at start and guards routes | Gateway                            |
| Shared, InternalClient | libraries, not services (below)                                                 | project reference                  |

FeatureFlags is a frontend contract (HANDOFF "Decyzje" 2026-12-06): `GET /FeatureFlags/GetFeatureFlags` returns `FeatureFlagsConfiguration` as camelCase booleans, and the frontend's `featureGuard(flag)` opens routes by it. `Dashboard` turns on the whole `/app` panel, so it must stay `"true"` in every config (base `appsettings.json`, Development, `deploy/*`, secret `FEATUREFLAGS_SETTINGS`). A new switchable feature means a new property in `FeatureFlagsConfiguration` (a GitHub secret change, PODSUMOWANIE "Do zrobienia"), a HANDOFF contract entry, and the flag name added to `FeatureFlag` on the frontend. Do not rename or remove a flag without a HANDOFF entry: a missing flag reads as off.

**Reference service: Notification.** When unsure how something is done, copy the shape of Notification (newest, complete: CQRS, validation, localization, outbox, realtime, tests). Identity is older and has deviations listed at the bottom.

## Layers

Every service is `X.Api`, `X.Application`, `X.Core`, `X.Infrastructure`, plus `X.Contracts` when other services send it messages or call it.

| Layer              | Holds                                                                                                         | May reference                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Core**           | entities, enums, DTOs (responses), exceptions, repository interfaces, `*Configuration` options, `Resources/*.resx` | `Shared.Core` only                                                |
| **Application**    | commands/queries + handlers, request records, validators, mapping, application services, abstractions of outside systems (`IUserDirectory`) | own Core, `Shared.Application`, other services' `*.Contracts`     |
| **Infrastructure** | EF DbContext, configurations, migrations, repositories, HTTP clients, MassTransit consumers, SignalR, hosted services, DI | own Application + Core + Contracts, `Shared.Infrastructure`, `InternalClient` |
| **Api**            | `Program.cs`, controllers, appsettings, Dockerfile                                                             | own Application + Infrastructure, `Shared.Infrastructure`         |
| **Contracts**      | message and internal-request records only, no logic, no dependencies                                          | nothing                                                           |

The dependency rule points inward: Core knows nothing of EF, HTTP, MassTransit or ASP.NET. A service never references another service's Core/Application/Infrastructure: cross-service types go through `*.Contracts`.

## A use case

One use case = one `sealed record` (the message) + one `sealed class` handler, in one file in `Commands/` or `Queries/` (Notification style; Identity keeps a folder per use case with the same content: follow the style of the service you are in).

```csharp
public sealed record MarkAsRead(Guid UserId, Guid NotificationId) : ICommand;

public sealed class MarkAsReadHandler(INotificationRepository repository, TimeProvider timeProvider)
    : ICommandHandler<MarkAsRead>
{
    public async Task HandleAsync(MarkAsRead command, CancellationToken cancellationToken) { ... }
}
```

- `ICommand` + `ICommandHandler<T>` when nothing is returned; `IQuery<TResult>` + `IQueryHandler<T, TResult>` when something is (also for writes that return data, e.g. `SignUp`).
- Handlers are registered by `services.AddCQRS(Assembly.GetExecutingAssembly())` (Scrutor). Scrutor 6+ skips `internal` classes unless `publicOnly: false`: handlers are `public`.
- The user id comes from the controller (claims), never from the request body.
- Failures the client must see are `CustomException` subclasses in `Core/Exceptions` (`backend-api`). Anything else is a bug and becomes 500.

## Coding rules

- **Types everywhere.** Nullable reference types are on in every project: no `!` to silence a warning (fix the flow or throw), `?` only where null is a real state. Records for messages, DTOs, requests and contracts; `sealed` on every class not designed for inheritance; `internal` for Infrastructure implementations (only the `Extensions` entry point is public). Enums or constants for closed sets, parsed at the edge (see `PreferenceValues`), never magic strings deep in logic.
- **Entities** guard their invariants: private setters, a constructor that takes every required value, methods for state changes (`UserPreferences.Update`). Ids are `Guid.CreateVersion7()` set in code.
- **Time:** inject `TimeProvider` (`services.TryAddSingleton(TimeProvider.System)`), store UTC (`GetUtcNow().UtcDateTime`); never `DateTime.Now`.
- **Async:** every I/O method is `async`, takes and passes `CancellationToken`.
- **Mapping:** manual (`ToDto()` extension methods in `Application/Mapping`). AutoMapper is not used in new code (licence and known vulnerabilities).
- **Options:** one `XConfiguration` class per section in Core, bound with `services.Configure<T>(configuration.GetSection(nameof(T)))` (`GetRequiredSection` when the service cannot start without it), read through `IOptions<T>`.
- **Comments** say *why* (one-line XML `<summary>` on public types, a comment before non-obvious code). Code, identifiers and comments in English; user-facing texts in `.resx` (PL + EN).
- **Packages:** newest version with a free licence; stop at the last free one when a package goes commercial (AutoMapper ≤14, MassTransit ≤8). Record a version bump in PODSUMOWANIE.

## Shared

| Project                 | Gives                                                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `Shared.Core`           | `ICommand`/`IQuery` + handlers, `CustomException`, `AuthPolicies` (`External` cookie, `Internal` service JWT, `Admin`), shared options, `SupportedLanguages`, `LanguageScope` |
| `Shared.Application`    | `AddCQRS`, `IRoutes` (URLs of other services), `AddScopedValidator`                                                            |
| `Shared.Infrastructure` | `AddSharedInfrastructure` / `UseSharedInfrastructure` (auth, exception middleware, validation filter, localization, Swagger), `RegisterPostgres<T>`, `sharedSettings*.json` |
| `InternalClient`        | `IInternalRequestSender` (signed service-to-service HTTP), `IInternalTokenFactory`                                             |

Something two services need goes to Shared only when it is infrastructure (auth, errors, localization). Domain types never go to Shared.

## Configuration and deploy

- `appsettings.json` per service (production shape, empty secrets), `appsettings.Development.json` (local values), `Shared.Infrastructure/sharedSettings{,.Development}.json` (auth keys, cookie, RabbitMQ, `RoutesConfiguration` URLs of other services). Environment variables win over all files (`RabbitMqConfiguration__Host=localhost`).
- **CI** (`.github/workflows/publish-services.yml`, runs on `prod`): each service's `appsettings.json` is **replaced whole** by a GitHub secret (`IDENTITY_SETTINGS`, `NOTIFICATION_SETTINGS`, ..., `SHARED_SETTINGS`, `GATEWAY_SETTINGS`). So every new key in an `appsettings.json` or `sharedSettings.json` is also a secret change: add a line to PODSUMOWANIE "Do zrobienia" naming the secret and the key, in the same change.
- **Gateway** routes in `Gateway.Api/appsettings*.json` (`ReverseProxy.Routes` + `Clusters`); a route whose responses are personal or whose POSTs must not purge the cache gets `"Metadata": { "OutputCache": "Disabled" }`.
- Dev ports (from `sharedSettings.Development.json` / Gateway clusters): Identity 5165, ActionTokens 5228, Mailer 5169, Notification 5140, FeatureFlags 5289, Gateway 5170.
- New service: follow [`NEW-SERVICE.md`](NEW-SERVICE.md).

## Known deviations (fix when touching the code)

- `Identity.Core` references `Shared.Infrastructure` (breaks the dependency rule).
- `Shared.Application` still references AutoMapper 14 (`Mapper/Extensions.cs`, known high vulnerabilities): remove once nothing calls it.
- Explicit `Microsoft.Extensions.*` package references that .NET 11 already provides (NU1510 warnings in the build output).
- `TrashTracker/` is an unfinished leftover: not in the Gateway, not deployed.
