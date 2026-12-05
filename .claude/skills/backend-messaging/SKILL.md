---
name: backend-messaging
description: Communication between MyApp services - internal HTTP with InternalClient and the Internal JWT policy, RabbitMQ messages with MassTransit 8 (contracts projects, consumers, EF outbox/inbox, queue naming), and SignalR realtime in Notification. Use when one service calls or notifies another, when adding a message, consumer, internal endpoint or realtime event.
---

# Backend messaging

## Pick the channel

| Need                                                                  | Channel                                    | Example                                         |
| --------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------- |
| An answer now, the caller cannot continue without it                  | internal HTTP (`IInternalRequestSender`)   | Notification → Identity `GET internal/users/{id}`, Identity → ActionTokens `Issue` |
| Fire-and-forget work that must survive a crash and run exactly once   | RabbitMQ command (MassTransit, outbox)     | Notification → Mailer `NotificationEmail`, any service → Notification `SendUserNotification` |
| Push to browsers                                                      | SignalR hub, fed by a per-instance queue   | Notification `notificationCreated`              |

### Consistency across services

A user request touching two services' data has no shared transaction. Pick one of these, never a bare "save here, then call there":

- **Side effect after a change** (send an e-mail, issue a token for it): publish an own message through the outbox in the same `SaveChanges` as the change, and do the remote calls in its consumer. The request answers without waiting; retries cover outages. Example: Identity `SendAccountEmail` (sign-up, resend, forgot password) → `SendAccountEmailConsumer` issues the token and publishes the e-mail.
- **Remote call that must succeed for the change to count** (use a one-time token): check without side effects first (`ActionTokens/Check`), then in `IUnitOfWork.ExecuteInTransactionAsync` change the local rows and make the irreversible remote call **last**; when it fails the transaction rolls back. Example: Identity `ConfirmEmail`, `ResetPassword`. No retrying execution strategy around such a transaction (it would repeat the remote call).
- **Clean-up that may fail** (revoke old links): after the commit, best effort, `try` + warning log; never fail a request whose change is already saved.
- A remote call retried by a consumer must be idempotent: pass the message `Id` as a request id (`IssueActionToken.RequestId`) so a retry replaces the earlier attempt's result instead of being refused or duplicated.
- Publish a message with its concrete type (`PublishAsync<ConfirmationEmail>`, not `object`): MassTransit routes by type.

## Contracts

- Every message and internal request/response that crosses a service boundary is a `sealed record` in the **receiving** service's `X.Contracts` project (no dependencies, no logic). The sender references `X.Contracts`, nothing else of X.
- MassTransit names exchanges after the record's full type name: moving or renaming a contract namespace orphans messages already queued. Treat it as a breaking deploy (empty queues first) and note it in PODSUMOWANIE.
- Messages carry an `Id` (Guid) when the consumer must be idempotent, and the recipient's `Language` when it produces user-facing text.
- Contract changes are additive: new optional property with a default. Removing or retyping a property needs both sides deployed together.

## Internal HTTP

- Caller: an `internal sealed` client in `X.Infrastructure` (e.g. `IdentityUserDirectory`) behind an interface in `X.Application/Abstractions`, so handlers stay testable. URL from `IRoutes.RoutesConfiguration.YRoutes.Z` (`sharedSettings*.json`, new key → `SHARED_SETTINGS` secret). `SendRequestAsync<TBody, TResponse>`; map 404 to `null`, call `EnsureSuccessStatusCode()` for the rest. A private response record mirrors only the fields the caller reads.
- Callee: action under `internal/` with `[Authorize(Policy = AuthPolicies.Internal)]`. The token's `sub` is the calling service.
- Unreachable service → `InternalClientException` → 503 for the browser.

## RabbitMQ (MassTransit 8.5, last Apache-2.0 version)

- Set up in `X.Infrastructure/Messaging/Extensions.cs` (copy Notification): `KebabCaseEndpointNameFormatter("x", false)` (queues `x-<consumer>`), `AddConsumer<T>()`, `AddEntityFrameworkOutbox<XDbContext>` with `UsePostgres()` + `UseBusOutbox()`, inbox on durable endpoints. Outbox/inbox tables come from the migration.
- Empty `RabbitMqConfiguration.Host` → in-memory bus (single local instance; log a warning). Local tests with RabbitMQ: `RabbitMqConfiguration__Host=localhost`.
- Publishing from a handler: through an abstraction (`IIntegrationEventPublisher`) and inside the same `SaveChangesAsync` as the data change, so the outbox makes both happen or neither.
- Consumer: `internal sealed class XConsumer : IConsumer<TMessage>` in `Messaging/Consumers`; it validates the message (validator registered with `AddScopedValidator`), then calls the same handler an HTTP action would. Duplicates (same `Id`) are ignored. A failure that retrying cannot fix (recipient deleted) is caught and logged as a warning; everything else throws, so MassTransit retries and finally moves the message to `_error`.
- Retries for transient failures (SMTP, HTTP): `UseMessageRetry` with increasing intervals (Mailer: 5 s / 30 s / 2 min / 10 min).

## Realtime (Notification)

- Hub `/Notification/hub` only sends; changes go through HTTP. Groups: `public:{lang}`, `user:{id}:{lang}`.
- Multi-instance fan-out without a backplane: handlers publish an internal event; each instance consumes it from its own auto-delete queue `notification-realtime-<host>-<guid>` and pushes to its own connections.
- A new client event is a contract change for the frontend: method name and payload record go to HANDOFF.
