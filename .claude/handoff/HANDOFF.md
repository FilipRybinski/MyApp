# HANDOFF: wspólna tablica backendu i frontendu

Jedyne miejsce, w którym agent backendowy (sesje w `Y:\MyApp`) i frontendowy (sesje w `Y:\MyApp\frontend`) przekazują sobie pracę.
Czytaj na początku każdego zadania z makiety, aktualizuj na końcu. Plik jest lokalny (poza gitem obu repo).

## Przepływ

```
kanwa (projektant)
  ├─► frontend/.fr-tech-design/      (SPEC, CHANGELOG, makiety)    ┐ nadpisywane automatycznie:
  └─► microservices/.fr-tech-backend/ (BACKEND-FR-TECH, CHANGELOG) ┘ NIE edytować, poprawki → „Uwagi do designu”
        │
        ▼
1. BACKEND  (skill `backend-sync`): wdraża, wpisuje kontrakt do „Zmiany kontraktu”, ustawia status B na tablicy
        │
        ▼
2. FRONTEND (skill `design-sync`): wdraża ekran na kontrakcie z tego pliku, ustawia status F
```

- **Kolejność:** backend przed frontendem. Frontend może zacząć ekran wcześniej na mocku, ale schemat Zod pisze dopiero z wpisu w „Zmiany kontraktu”.
- **Źródło prawdy dla API:** kod backendu (rekordy DTO i request w C#), streszczony we wpisie „Zmiany kontraktu”. Gdy SPEC albo BACKEND-FR-TECH mówi co innego, wygrywa ten plik, a rozbieżność trafia do „Uwagi do designu”.
- **Decyzje użytkownika** wspólne dla obu stron zapisuje ten, kto je dostał, w „Decyzje”. Decyzje tylko frontendowe zostają w `frontend/.claude/notes/DESIGN-SYNC.md`, tylko backendowe w `.claude/notes/BACKEND-SYNC.md`.
- **Wiadomość do drugiej sesji** (`SendMessage`) jest tylko powiadomieniem: treść zawsze ląduje tutaj, bo wiadomość może nie dojść albo zostać przeczytana dopiero w następnej sesji.
- Status: `—` nie dotyczy, `todo`, `w toku (sesja)`, `done (data)`, `blokada: powód`.

## Tablica

| Funkcja (wpis CHANGELOG / SPEC)                  | B (backend)        | F (frontend)        | Uwagi                                                   |
| ------------------------------------------------ | ------------------ | ------------------- | ------------------------------------------------------- |
| Rejestracja wg makiety (SPEC § 4.4, BE § 2.1)    | done (2026-12-05)  | done (2026-12-05)   | wdrażać razem: kontrakty niekompatybilne wstecz         |
| Format błędów `{code, reason, errors}` (BE § 0)  | done (2026-12-05)  | done (2026-12-05)   | frontend przyjmuje też stary ProblemDetails             |
| Komunikaty PL/EN (`Accept-Language`)             | done (2026-12-05)  | done (2026-12-05)   |                                                         |
| Potwierdzenie e-maila, reset hasła, Link wygasł  | done (2026-12-05)  | done (2026-12-05)   | brak `password/reset/validate`, patrz „Otwarte”         |
| Preferencje (zębatka), `/unsubscribe`            | done (2026-12-05)  | done (2026-12-05)   |                                                         |
| Dzwonek: REST                                    | done (2026-12-05)  | done (2026-12-05)   |                                                         |
| Dzwonek: na żywo (SignalR `/Notification/hub`)   | done (2026-12-05)  | todo                | `ws: true` w `proxy.conf.json` już jest (2026-12-05); nginx (`frontend/docker/nginx/default.conf.template`) ma już `Upgrade`/`Connection` i `map $connection_upgrade`; zostaje tylko klient SignalR z `?lang=` |
| Formularze „Wyślij pomysł”, kontakt `/cv`        | blokada: odłożone  | — (bez backendu)    | decyzja użytkownika 2026-12-05: nie robić, mogą się zmienić |
| Feature flagi przy starcie + guardy tras          | done (wcześniej)   | done (2026-12-06)   | `GET /FeatureFlags/GetFeatureFlags` → `FeatureFlagsConfiguration` (bool: dashboard, finance, management, marketplace); `Dashboard: true` w `appsettings.json`, `Development` i `deploy/{local,production}`; sekret `FEATUREFLAGS_SETTINGS` do ręcznej zmiany |
| Aplikacja mobilna: CORS Capacitora w Gateway     | todo               | —                   | `capacitor://localhost`, nagłówki SignalR               |

## Zmiany kontraktu

Najnowsze na górze. Pisze backend: endpoint, kształt request/response (ścieżka do rekordu C#), kody błędów, czy psuje zgodność. Frontend odhacza `F: done`.

### 2026-12-06: feature flagi jako kontrakt frontendu (endpoint bez zmian, zgodne). F: done
- `GET /FeatureFlags/GetFeatureFlags` (anonimowy) → `{ dashboard, finance, management, marketplace }` (bool, camelCase) → `FeatureFlags.Core/Configuration/FeatureFlagsConfiguration.cs`. Frontend woła go przy starcie razem z `IsAuthorized` i strzeże nim tras (`featureGuard`).
- `dashboard` = panel `/app`: musi być `true` (ustawione w `appsettings.json`, `Development`, `deploy/local`, `deploy/production`; sekret `FEATUREFLAGS_SETTINGS` do ręcznej zmiany).
- Nowa flaga: właściwość w `FeatureFlagsConfiguration` + wpis tutaj; frontend dopisuje nazwę do `FeatureFlag`. Brakująca flaga = wyłączona, więc zmiana nazwy lub usunięcie flagi psuje zgodność.

### 2026-12-05: maile kont wysyłane w tle (kontrakt bez zmian, zgodne). F: nic do zrobienia
- `SignUp`, `ResendConfirmationEmail`, `ForgotPassword`: odpowiedź nie czeka na ActionTokens ani Mailera. Przy ich awarii nadal 200/204, mail przychodzi po kilku sekundach (lub po powrocie usługi). Rejestracja nie kończy się już 5xx przez Mailera.
- `ConfirmEmail`, `ResetPassword`: 500 (np. awaria bazy) zostawia link ważnym, więc przycisk „Spróbuj ponownie” na tym samym linku jest poprawny. Dwa kliknięcia jednym linkiem: jedno 204, drugie 400 `InvalidAccountLink`.

### 2026-12-05: rejestracja bez `username`, zgoda, cyfra w haśle (psuje zgodność). F: done
- `POST /Identity/SignUp` `{ email, name, surname, password, acceptTerms, language? }`
  → `Identity.Application/Queries/SignUp/SignUp.cs`; odpowiedź `IdentityDto` → `Identity.Core/DTO/IdentityDto.cs`.
- `IdentityDto` = `{ id, email, name, surname, preferences }` (bez `username`) w `SignUp`, `SignIn`, `IsAuthorized`.
- Walidacja: `name`/`surname` 1–50 (`NotEmpty`, `MaximumLength`), `password` (`NotEmpty`, `MinimumLength` 8, `PASSWORD_NEEDS_DIGIT`), `acceptTerms` (`TERMS_NOT_ACCEPTED`), `email` (`EMAIL_TAKEN`). `USERNAME_TAKEN` usunięty. `ResetPassword` też `PASSWORD_NEEDS_DIGIT`.

### 2026-12-05: format błędów i lokalizacja. F: done
- Błąd domenowy: `{ code, reason }`; walidacja 400: `{ code: "VALIDATION_FAILED", reason, errors: { poleCamelCase: [{ code, message, params }] } }`. `reason` i `message` w języku z `Accept-Language` (`pl`/`en`, domyślnie `pl`).
- Kody wbudowane: `NotEmpty`, `MinimumLength`, `MaximumLength`, `EmailAddress`, `InvalidValue` (też zły JSON, pole `body` przy braku treści).

## Decyzje (wspólne, wygrywają z SPEC i BACKEND-FR-TECH)

- 2026-12-05 Rejestracja: Imię, **Nazwisko (wymagane)**, E-mail, Hasło (min. 8, cyfra), Powtórz hasło (tylko frontend), zgoda `acceptTerms`. Bez nazwy użytkownika.
- 2026-12-05 Formularze pomysłu i kontaktu: odłożone, bez backendu.
- 2026-12-05 Wypisanie z e-maili: `POST /Identity/Unsubscribe { token }` (nie GET: skanery linków odpalają GET).
- 2026-12-06 Zalogowany a strona startowa: zalogowany użytkownik **zawsze** trafia z `/` (i z `/login`, `/register`, `/forgot-password`) na `/app/dashboard`; strona startowa (Landing) jest dla gościa i pokazuje się po wylogowaniu. Zalogowany nie widzi opcji gościa („Zaloguj się”, „Załóż konto”): w pasku stron publicznych (`/cv`) ma zamiast nich przycisk „Pulpit” / „Dashboard” (PL/EN jak w aplikacji), bez linków do sekcji strony startowej (pętla). Górny pasek panelu: „Pulpit”, „O nas”, „Kontakt” (bez „Start” i „Oferta”) i **bez przełącznika motywu** (jest w sidebarze i pod zębatką). Logo w panelu → `/app/dashboard`.
- 2026-12-06 Dostęp do tras i feature flagi: **każda trasa** frontendu deklaruje dostęp guardem (`publicGuard`, `guestGuard`, `authGuard`, `featureGuard(flag)`), test `app.routes.spec.ts` to wymusza. Flagi są **tylko w serwisie FeatureFlags** (konfiguracja `FeatureFlagsConfiguration`, sekret `FEATUREFLAGS_SETTINGS`): nową funkcję włącza się przez config. Frontend pobiera je **przy starcie, równolegle z sesją** (`GET /FeatureFlags/GetFeatureFlags`), żeby guardy wiedziały, co użytkownik może otworzyć. Flaga `dashboard` = panel `/app` (wyłączona: zalogowany zostaje na stronie startowej, bez „Pulpitu”). Backend niedostępny → domyślne: `dashboard` wł., reszta wył. Flaga, której backend nie wysyła, jest wyłączona. Flagi są globalne (nie per użytkownik); per użytkownik/rola to przyszły kontrakt backendu.

## Uwagi do designu (do poprawienia przez projektanta na kanwie)

Foldery `.fr-tech-design/` i `.fr-tech-backend/` są nadpisywane, więc poprawki w nich znikają. Zbieraj tu, przekaż użytkownikowi, usuń po poprawce na kanwie.

- SPEC § 4.4 / § 4.7.1, wiersz `SignUp`: nadal `username` i stare komunikaty; brak `acceptTerms`.
- Makieta `Login`: brak pola „Nazwisko” (wymagane od 2026-12-05).
- SPEC § 4.7.1: stary format walidacji (ProblemDetails, angielskie teksty); obowiązuje format z „Zmiany kontraktu”.
- BACKEND-FR-TECH § 0 i § 2.1: lokalne poprawki z 2026-12-05 (format błędów, rejestracja, `username` usunięty) zginą przy następnym nadpisaniu; treść jest w „Zmiany kontraktu” i „Decyzje”.
- BACKEND-FR-TECH § 2.2: `ConfirmEmail` nie zwraca `{ email }` (SPEC każe frontendowi go pominąć); § 2.4 `GET password/reset/validate` nie istnieje.

- SPEC § 4 (Routing i widoki) / makieta `Landing`: brak informacji, że zalogowany jest przekierowywany z `/` na `/app/dashboard` i widzi „Pulpit” zamiast opcji gościa (decyzja 2026-12-06).
- Makiety panelu (`Dashboard*`): górny pasek ma „Start”, „Oferta” i przełącznik motywu; od 2026-12-06 „Pulpit”, „O nas”, „Kontakt”, bez motywu.
- SPEC § 4.8 (splash): `GET /FeatureFlags/…` wdrożone jako `GET /FeatureFlags/GetFeatureFlags`.

## Otwarte (czeka na decyzję użytkownika)

- Rejestracja zwraca `EMAIL_TAKEN`; BACKEND-FR-TECH § 2.1 proponuje identyczną odpowiedź dla zajętego e-maila (ochrona przed enumeracją).
- `GET /Identity/password/reset/validate` (sprawdzenie linku i zamaskowany e-mail przed formularzem nowego hasła): robić?
- „Zapamiętaj mnie” i limit prób logowania (429): kiedy?
