---
name: backend-api
description: HTTP contract of the MyApp backend - controllers, request/response records, status codes, the { code, reason } error format, FluentValidation rules and error codes, PL/EN messages in .resx with the hand-maintained .Designer.cs, auth policies, cache headers, and publishing the contract to the frontend. Use when adding or changing an endpoint, request or response field, error code, validation rule or translated message.
---

# Backend API contract

The frontend parses every response with a Zod schema written from what this skill produces, so the contract is a promise: change it only together with a `HANDOFF.md` entry.

## Endpoint shape

- Controller in `X.Api/Controllers`, `[ApiController]`, `[Route("[controller]")]` (URL `/X/...`, the Gateway route prefix), `sealed`, primary-constructor injection of the handlers it calls.
- Class-level `[Authorize(Policy = AuthPolicies.External)]` (signed-in user, `token` cookie); `[AllowAnonymous]` per action for guests; `AuthPolicies.Admin` for admin actions; `AuthPolicies.Internal` for service-to-service endpoints, which live under `internal/` and are called by URL from `RoutesConfiguration`, not through the Gateway.
- The action only maps: read the user id from claims, build the command/query from the request record + route values, call the handler, return. No logic, no repository.
- Body: a request record in `Application/Requests` (or the command record itself when it carries no server-side values, as Identity does). Server-side values (user id, time, language) never come from the body.
- Responses: `ActionResult<TDto>` with a DTO record from `Core/DTO`; 200 with body, 204 for commands without a result. JSON is camelCase.
- Private responses: `[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]` on the controller. A public, cacheable response sets `Cache-Control: public, max-age=N` itself; the Gateway caches only those.
- XML `<summary>` on each action naming the screen or spec section it serves; it shows in Swagger, which is the browsable contract.

## Errors

Two shapes, produced by Shared, never by hand:

```jsonc
{ "code": "NOT_FOUND", "reason": "Powiadomienie nie istnieje." }                       // CustomException
{ "code": "VALIDATION_FAILED", "reason": "Popraw zaznaczone pola.",
  "errors": { "password": [{ "code": "PASSWORD_NEEDS_DIGIT", "message": "...", "params": {} }] } } // validation
```

- **Domain failure** → `sealed class XException(...) : CustomException("English message for logs")` in `Core/Exceptions`. Override `StatusCode` (default 400), `Code` (default: class name without `Exception`; shared codes: `NOT_FOUND`, `VALIDATION_FAILED`, `TOO_MANY_ATTEMPTS`), `MessageArgs`, `RetryAfter` (429 → `Retry-After` header). Add the `.resx` key = class name without `Exception`.
- **Field failure** → a validator rule. Built-in validators keep their code (`NotEmpty`, `MinimumLength`, `MaximumLength`, `EmailAddress`; messages already translated by Shared). A rule of our own sets `.WithErrorCode(ValidationCodes.X)` (`SCREAMING_SNAKE`, constant in `Application/Validators/ValidationCodes.cs`) and `.WithMessage(_ => XMessages.Key)` (lambda, so the message is read in the request language).
- A new code the frontend must show is a contract change: list it in the HANDOFF entry.

## Validation

- `AbstractValidator<TRequest>` in `Application/Validators`, `internal sealed`, registered with `services.AddScopedValidator<TRequest, TValidator>()`; the shared `ValidationFilter` runs it before the action. Malformed JSON becomes `InvalidValue` on the field (`body` when the body is missing).
- `Cascade(CascadeMode.Stop)` on a property whose later rules assume the earlier ones (a digit check after `NotEmpty`).
- Rules reused by several requests are one extension method (`AccountRules.NewPassword()`), never copied.
- Same limits as the frontend form (SPEC / BACKEND-FR-TECH); when they differ, ask, then record the decision in HANDOFF.

## Messages PL/EN

- Request language: `Accept-Language` (`pl`|`en`, default `pl`); SignalR: `?lang=`; outside a request (e-mail, push): `LanguageScope`.
- `Core/Resources/XMessages.resx` (English, neutral) + `XMessages.pl.resx`. Keys: exception key, `Field_{Property}` (field name used in built-in messages), own validation messages, labels. Placeholders `{0}` with `MessageArgs`.
- `XMessages.Designer.cs` sits next to the `.resx` (`PublicResXFileCodeGenerator`). Rider regenerates it on save, the command line does not: when you edit the `.resx` outside the IDE, add/remove the matching property in `.Designer.cs` by hand, in alphabetical order, same pattern as its neighbours. A key used in code but missing in `.Designer.cs` fails the build; a key missing in `.pl.resx` silently falls back to English, so add both.
- Texts written by people (titles, message bodies) are never translated.

## Publishing the contract

After the endpoint works, add a `HANDOFF.md` "Zmiany kontraktu" entry (newest on top): method + path, request fields with types and optionality, response record path (`X.Core/DTO/...`), error codes, whether it breaks the current frontend. Then a board row status and a `SendMessage` to the frontend session. Removing or renaming a response field breaks the frontend's Zod parsing: mark it **psuje zgodność** and say they must ship together.
