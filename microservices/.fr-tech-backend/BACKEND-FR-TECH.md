# FR-TECH – założenia dla backendu

Wymagania wynikające z projektu graficznego i specyfikacji frontendu. Plik jest **aktualizowany przy każdej zmianie designu**;
co się zmieniło – patrz `BACKEND-CHANGELOG.md` obok.

- Źródło po stronie frontendu: `Y:\MyApp\frontend\.fr-tech-design\` – `SPEC.md` (§ 4.4 logowanie/rejestracja, § 4.6 powiadomienia, § 4.7 e-maile)
  oraz `emails/` (szablony e-maili + `emails/README.md` ze zmiennymi).
- Architektura bez zmian: mikroserwisy .NET 11 (Api / Application / Core / Infrastructure, własne CQRS), Gateway na YARP,
  Postgres + EF Core, MassTransit + RabbitMQ, JWT w cookie `token`. Stan projektu: `Y:\MyApp\.claude\notes\PODSUMOWANIE.md`.
- Nazwy serwisów według folderu `microservices/` (stan 2026-12-05): **Gateway, Identity, ActionTokens, Mailer, Notification, FeatureFlags, Shared, InternalClient, TrashTracker**.
  W `PODSUMOWANIE.md` część z nich występuje pod starymi nazwami (TokenRegistry → ActionTokens, QueueMailer → Mailer, RequestClient → InternalClient).
- Wszystkie czasy w UTC, identyfikatory `Guid.CreateVersion7()`, błędy jako `ProblemDetails` z polem `code` (lista kodów w § 9).

---

## 0. Stan wdrożenia (2026-12-05) – czytaj najpierw
Część założeń z § 2 jest już zrobiona, ale **inaczej niż w pierwotnej propozycji**. Obowiązuje to, co zaimplementowano
(opis dla frontu: `frontend/.fr-tech-design/SPEC.md` § 4.7.1):

| Endpoint | Body | Sukces | Błędy |
|---|---|---|---|
| `POST /Identity/SignUp` | `{ email, name, surname, password, acceptTerms, language? }` | 200 `IdentityDto` (bez logowania, e-mail z linkiem) | 400 walidacja |
| `POST /Identity/SignIn` | `{ email, password }` | 200 `IdentityDto` + cookie | 400 `InvalidCredentials`, 403 `EmailNotConfirmed` |
| `POST /Identity/ConfirmEmail` | `{ token }` | 204 | 400 `InvalidAccountLink` |
| `POST /Identity/ResendConfirmationEmail` | `{ email }` | 204 zawsze | 400 walidacja |
| `POST /Identity/ForgotPassword` | `{ email }` | 204 zawsze | 400 walidacja |
| `POST /Identity/ResetPassword` | `{ token, password }` | 204 | 400 `InvalidAccountLink`, 400 walidacja |
| `GET /Identity/IsAuthorized` | – | 200 `IdentityDto` albo `null` | – |
| `GET /Identity/Logout` | – | 200 | 401 |
| `POST /Identity/UpdatePreferences` | `{ theme?, language?, emailNotifications? }` | 200 `preferences` (pełne) | 400 walidacja, 401, 404 `UserNotFound` |
| `POST /Identity/Unsubscribe` | `{ token }` (bez logowania) | 200 `{ maskedEmail }`, powtórka też 200 | 400 `InvalidAccountLink`, 400 walidacja |

- Błędy (od 2026-12-05, PL/EN wg `Accept-Language`): domenowe `{ code, reason }` (np. `InvalidAccountLink`, `EmailNotConfirmed`), walidacja 400 `{ code: "VALIDATION_FAILED", reason, errors: { poleCamelCase: [{ code, message, params }] } }` (kody pól: `NotEmpty`, `MinimumLength`, `MaximumLength`, `EmailAddress`, `InvalidValue`, `EMAIL_TAKEN`, `PASSWORD_NEEDS_DIGIT`, `TERMS_NOT_ACCEPTED`, `INVALID_LANGUAGE`, `INVALID_THEME`, `INVALID_LINK`, `MUST_BE_FUTURE`, `INVALID_TYPE`, `TOO_MANY_ITEMS`). Opis: `.claude/notes/PODSUMOWANIE.md` § 4g. Kody z § 9 (`TOKEN_INVALID`, `EMAIL_NOT_CONFIRMED` …) to pierwotna propozycja – **nie zmieniaj działających kodów**.
- Ścieżki frontu w linkach z e-maili: `/confirm-email?token=…`, `/reset-password?token=…` (`AccountLinksConfiguration` w Identity.Api) – nie zmieniać bez frontu.
- Ponowna wysyłka: nowy link najwcześniej po 1 min, wcześniejsze prośby po cichu pomijane (bez 429).
- **Preferencje (zrobione 2026-12-05):** `IdentityDto` ma `preferences: { theme, language, emailNotifications }` (SignUp, SignIn, IsAuthorized).
  Osobna tabela `UserPreferences` (1–1 z `Identities`). Domyślne przy rejestracji: `dark`, język z `language` w body albo z `Accept-Language`
  (inaczej `pl`), `emailNotifications = true`. Wartości bez rozróżniania wielkości liter, odpowiedź zawsze małymi. Wewnętrzne
  `GET /Identity/internal/users/{id}` zwraca prawdziwe `emailNotifications` i `language`.
- **Wypisanie z e-maili (zrobione 2026-12-05):** `{{unsubscribe_url}}` = `{AccountLinksConfiguration.UnsubscribeUrl}?token=…` (dev `http://localhost:4200/unsubscribe`).
  Token `Unsubscribe` w ActionTokens: wielokrotny, 60 dni, bez cooldownu, nowe linki nie unieważniają starszych. Notification bierze link z
  `POST /Identity/internal/users/{id}/unsubscribe-link` (Internal) przy każdym mailu; gdy się nie uda, linkuje `/app/preferences`.
  Front: strona `/unsubscribe?token=…` z przyciskiem (nie wołać POST automatycznie – skanery linków w poczcie) → `POST /Identity/Unsubscribe`.
- **Język e-maili:** kontrakty Mailera mają `Language` (`pl`/`en`, inaczej PL); szablony EN w `Mailer.Infrastructure/Mailbox/Templates/en`.
- **Jeszcze nie ma** (z tej listy front korzysta lub skorzysta): sprawdzenie tokenu bez zużycia (§ 2.4 `validate`), e-mail w odpowiedzi `ConfirmEmail`,
  „Zapamiętaj mnie”, wylogowanie z innych urządzeń, 429 z `Retry-After`.
  Endpointy dodawaj w tej samej konwencji nazw (`POST /Identity/NazwaAkcji`), np. `UpdatePreferences`, `Unsubscribe`.

## 1. Podział pracy na serwisy

| Serwis | Co dochodzi |
|---|---|
| **Identity** | rejestracja z imieniem i zgodą, potwierdzenie e-maila, ponowna wysyłka, „Zapamiętaj mnie”, reset hasła, `GET me`, **preferencje (motyw, język, powiadomienia e-mail)**, wypisanie z e-maili |
| **ActionTokens** | typy tokenów: potwierdzenie e-maila, reset hasła, wypisanie z e-maili |
| **Mailer** | renderowanie szablonów Handlebars z `emails/`, wersja HTML + tekst, nowe kontrakty wiadomości |
| **Notification** | cały serwis powiadomień (dziś szkielet): publiczne i osobiste, przeczytane/usunięte, licznik, admin, wiadomości użytkownik → użytkownik |
| **Gateway** | trasy do nowych endpointów, cache tylko dla publicznych powiadomień |
| *(do decyzji)* | formularz „Zaproponuj moduł” i formularz kontaktowy z `/cv` – § 7 |

## 2. Identity

### 2.1 Rejestracja
Formularz: **Imię, Nazwisko, E-mail, Hasło, Powtórz hasło, zgoda na regulamin i politykę prywatności**
(decyzja 2026-12-05: nazwisko wymagane, więc makieta `Login` potrzebuje pola „Nazwisko”).

- **Zrobione 2026-12-05.** `POST /Identity/SignUp` `{ email, name, surname, password, acceptTerms, language? }`.
- Walidacja: imię i nazwisko wymagane (1–50 znaków, same spacje odrzucane, zapis po `trim`), e-mail poprawny (normalizacja `lower(trim())`),
  hasło **min. 8 znaków i co najmniej jedna cyfra** (`PASSWORD_NEEDS_DIGIT`, ta sama reguła w `ResetPassword`),
  zgoda `acceptTerms: true` (`TERMS_NOT_ACCEPTED`). „Powtórz hasło” sprawdza tylko frontend.
- Zapisywane `Name`, `Surname`, `TermsAcceptedAt` (UTC) i `TermsVersion` (z `TermsConfiguration.CurrentVersion` serwera, nie od klienta).
  Konta sprzed zmiany mają `TermsAcceptedAt`/`TermsVersion` = null.
- `Username` **usunięty** (kolumna, indeks, pole w `IdentityDto`, kod `USERNAME_TAKEN`). Pole `username` wysłane przez starego klienta jest ignorowane.
- Konto po rejestracji **nieaktywne** (`EmailConfirmedAt = null`), wysyłka e-maila `confirm-email` (§ 5).
- Odpowiedź taka sama, gdy e-mail już istnieje (ochrona przed enumeracją) – np. 202 i komunikat „Sprawdź skrzynkę”;
  właścicielowi istniejącego konta można wysłać zwykły e-mail informacyjny (szablon `base`).

### 2.2 Potwierdzenie e-maila
- `POST /Identity/confirm-email` `{ token }` → aktywuje konto, token jednorazowy (ActionTokens, ważność **24 h**).
  Front woła go automatycznie po wejściu z linku i pokazuje ekran „Adres e-mail potwierdzony” – odpowiedź 200 zwraca `{ email }`
  (wyświetlany na ekranie). Po potwierdzeniu można od razu zalogować użytkownika (ustawić cookie) – do decyzji, front obsłuży oba warianty.
- Ponowne użycie / wygasły token → `TOKEN_INVALID` / `TOKEN_EXPIRED`; już potwierdzone → 200 (idempotentnie).
- `POST /Identity/confirm-email/resend` `{ email }` → zawsze 202, limit np. 3 / godzinę na adres i IP.
- Front ma ekran **„Link wygasł”** (ten sam dla `TOKEN_EXPIRED` i `TOKEN_INVALID`) z polem e-mail i przyciskiem „Wyślij nowy link”,
  który woła ten endpoint. Odpowiedź nie może zdradzać, czy konto istnieje / czy jest już potwierdzone; przy limicie → `TOO_MANY_ATTEMPTS` + `Retry-After`.
- Link w e-mailu: `{FrontendBaseUrl}{ConfirmEmailPath}?token=…` – ścieżka z konfiguracji (§ 8).

### 2.3 Logowanie / wylogowanie
- Formularz: e-mail, hasło, **„Zapamiętaj mnie”** (`rememberMe: bool`).
- `rememberMe = false` → cookie sesyjne (bez `Expires`), JWT krótko (np. 12 h); `true` → cookie trwałe np. 30 dni. → wartości do potwierdzenia.
- Konto niepotwierdzone → `EMAIL_NOT_CONFIRMED` (front pokaże link „Wyślij ponownie”). Złe dane → `INVALID_CREDENTIALS` (bez rozróżniania przyczyny).
- Limit prób logowania (np. 5 / 15 min na konto + IP) → `TOO_MANY_ATTEMPTS`.
- Cookie `token`: `HttpOnly`, `Secure`, `SameSite=Lax` (dla aplikacji Capacitor sprawdzić `SameSite=None`).

### 2.4 Reset hasła
- `POST /Identity/password/forgot` `{ email }` → **zawsze 202** (bez enumeracji), jeśli konto istnieje – e-mail `reset-password`
  z tokenem jednorazowym ważnym **60 min**; nowy token unieważnia poprzedni.
  Do e-maila `request_info`: data/godzina + przeglądarka i system z `User-Agent` (np. „5 grudnia 2026, 11:52 · Chrome, Windows”).
- `POST /Identity/password/reset` `{ token, newPassword }` → te same zasady hasła co przy rejestracji; po zmianie unieważnić
  istniejące sesje (np. `PasswordChangedAt` sprawdzane przy walidacji JWT) i wysłać krótkie potwierdzenie (szablon `base`).
- Link: `{FrontendBaseUrl}{ResetPasswordPath}?token=…`.
- Weryfikacja tokenu bez zmiany hasła: `GET /Identity/password/reset/validate?token=…` → 200 `{ maskedEmail: "a•••@przyklad.pl" }` / `TOKEN_EXPIRED` / `TOKEN_INVALID`
  (zamaskowany adres jest pokazywany nad formularzem nowego hasła),
  żeby front od razu po wejściu z linku pokazał formularz albo ekran „Link wygasł” (zamiast błędu dopiero po wpisaniu hasła).
  Ekran „Link wygasł” dla resetu woła `POST /Identity/password/forgot`.

### 2.5 Profil i ustawienia
- **Preferencje (nowe, 2026-12-05):** `GET /Identity/IsAuthorized` zwraca `IdentityDto` rozszerzone o
  `preferences: { theme: "light"|"dark"|"system", language: "pl"|"en", emailNotifications: bool }`.
- `POST /Identity/UpdatePreferences` `{ theme?, language?, emailNotifications? }` (konwencja nazw jak `SignUp`/`ConfirmEmail`) – częściowa aktualizacja,
  zwraca pełne `preferences`, wymaga zalogowania. Front zapisuje optymistycznie przy każdej zmianie (widok `/app/preferences` **i** przyciski motywu/języka
  w navbarze), więc endpoint musi być szybki i idempotentny; zła wartość enum → 400 walidacja.
- Domyślne przy rejestracji: `theme = "dark"`, `language` = z nagłówka `Accept-Language` (pl/en, inaczej `pl`), `emailNotifications = true`.
- `language` użytkownika wybiera wersję językową e-maili (na razie tylko PL – EN szablony dojdą później; fallback do PL).
- `GET /Identity/unsubscribe?token=…` (bez logowania) → wyłącza `emailNotifications`; token typu `Unsubscribe` (ActionTokens, długoterminowy lub podpisany HMAC).
  To jest `{{unsubscribe_url}}` w e-mailach powiadomień.

## 3. Notification (dzwonek w prawym górnym rogu)

Dzwonek widzą **wszyscy – także niezalogowani**. Lista z filtrami **Wszystkie / Aktualizacje / Wiadomości**, licznik nieprzeczytanych,
kliknięcie = przeczytane, kosz = usuń jedno, „Oznacz wszystkie jako przeczytane”, „Usuń wszystkie” (z potwierdzeniem), „Cofnij” po usunięciu.
**Bez trybu zaznaczania wielu.**

### 3.1 Typy i odbiorcy

| Typ | `audience` | Kto widzi | Filtr na froncie | Kto tworzy |
|---|---|---|---|---|
| `update` – aktualizacja aplikacji | `public` | wszyscy | Aktualizacje | admin |
| `admin` – ogłoszenie | `public` | wszyscy | Wiadomości | admin |
| `admin` – wiadomość do osoby | `user` | odbiorca | Wiadomości | admin |
| `user` – wiadomość od użytkownika | `user` | odbiorca | Wiadomości | zalogowany użytkownik |

### 3.2 Model danych (propozycja)
```
Notification        { Id, Type (update|admin|user), Audience (public|user), RecipientId?, SenderId?,
                      Title (≤120), Text (≤1000), Link?, CreatedAt, ExpiresAt? }
NotificationState   { UserId, NotificationId, ReadAt?, DeletedAt? }      -- PK (UserId, NotificationId)
```
- Stan przeczytania/usunięcia **per użytkownik** (publiczne powiadomienie jest jedno, stanów wiele).
- Usunięcie = `DeletedAt` (soft delete) – potrzebne do „Cofnij”; twarde czyszczenie np. po 30 dniach.
- Gość: stan trzymany przez front w `localStorage` – backend nic nie zapisuje.

### 3.3 API

| Metoda | Ścieżka | Kto | Opis |
|---|---|---|---|
| GET | `/Notification/public` | anonim | publiczne (update + admin public), najnowsze np. 20; **cache'owalne** (`Cache-Control: public, max-age=60`) |
| GET | `/Notification?filter=all\|updates\|messages&cursor=` | zalogowany | publiczne + osobiste, bez usuniętych, z `read`; paginacja kursorem |
| GET | `/Notification/unread-count` | zalogowany | `{ count }` do licznika na dzwonku; `no-store` |
| POST | `/Notification/{id}/read` | zalogowany | oznacz jako przeczytane (idempotentnie) |
| POST | `/Notification/read-all` | zalogowany | wszystkie widoczne → przeczytane |
| DELETE | `/Notification/{id}` | zalogowany | usuń jedno (soft) |
| DELETE | `/Notification` | zalogowany | usuń wszystkie widoczne (soft) → zwraca `{ deletedIds }` |
| POST | `/Notification/restore` | zalogowany | `{ ids }` – „Cofnij” ostatniego usunięcia |
| POST | `/Notification/announcements` | admin | `{ type: update\|admin, title, text, link? }` → publiczne |
| POST | `/Notification/direct` | admin | `{ recipientId, title, text, link? }` |
| POST | `/Notification/messages` | zalogowany | `{ recipientId, text }` → typ `user`, tytuł generowany: „{FirstName} {inicjał nazwiska}. wysłał(a) Ci wiadomość” |

Odpowiedź elementu listy:
```json
{ "id": "…", "type": "user", "label": "Wiadomość", "title": "…", "text": "…", "createdAt": "2026-12-05T10:40:00Z",
  "read": false, "sender": { "id": "…", "name": "Anna K.", "initials": "AK" }, "link": "/app/wiadomosci" }
```
`label`: `update` → „Aktualizacja”, `admin` → „Administrator”, `user` → „Wiadomość”. Czas względny („5 min temu”) liczy front.

### 3.4 Zasady
- Treści od użytkowników zawsze jako tekst (front escapuje), długość ≤ 1000, limit np. 20 wiadomości / godzinę na nadawcę.
- Nie można pisać do siebie; odbiorca musi istnieć i być aktywny. Blokowanie / zgłaszanie użytkowników → pytanie otwarte.
- Odświeżanie licznika: na start polling `unread-count` co 60 s; docelowo SSE lub SignalR (do decyzji).
- **E-mail o powiadomieniu**: dla typów `admin` (direct) i `user`, gdy odbiorca ma `emailNotifications = true` → event do Mailer
  (szablon `notification`). Ogranicznik, np. max 1 e-mail na 15 min na odbiorcę (zbiorczo). Publiczne ogłoszenia mailem tylko na żądanie admina.

## 4. ActionTokens

| Typ | Ważność | Użycie | Unieważnienie |
|---|---|---|---|
| `EmailConfirmation` | 24 h | jednorazowy | po użyciu lub wysłaniu nowego |
| `PasswordReset` | 60 min | jednorazowy | po użyciu, wysłaniu nowego lub zmianie hasła |
| `Unsubscribe` | długoterminowy | wielokrotny | przy zmianie e-maila |

Tokeny losowe (≥ 32 bajty, base64url), w bazie **tylko hash**. Endpointy ActionTokens wyłącznie z `[Authorize]` Internal (na `microservices` było zakomentowane – sprawdzić).

## 5. Mailer – e-maile

- Dziś w `Mailer.Core/Templates` są `ConfirmationEmail.html` i `ResetPasswordEmail.html`, a `ConfirmationEmail` ma tylko `(Id, Email)` – do zastąpienia nowymi szablonami i kontraktami z pełnymi zmiennymi.
- Szablony: kopia `frontend/.fr-tech-design/emails/*.html|*.txt` do zasobów Mailer (źródło prawdy zostaje w folderze designu;
  przy zmianie – patrz changelog). Składnia **Handlebars** → np. `Handlebars.Net` (MIT).
- Wysyłka `multipart/alternative` (HTML + tekst), temat jak w `emails/README.md`, nadawca np. `FR-TECH <no-reply@…>` → do ustalenia.
- Kontrakty (wydzielić do osobnego projektu kontraktów – dziś Identity referuje `Mailer.Application`):

| Kontrakt | Szablon | Zmienne |
|---|---|---|
| `ConfirmationEmail` (istnieje) | `confirm-email` | `name`, `email`, `confirm_url`, `expires_in` |
| `PasswordResetEmail` | `reset-password` | `name`, `email`, `reset_url`, `expires_in`, `request_info?` |
| `NotificationEmail` | `notification` | `name`, `notification_label`, `notification_title`, `notification_text`, `cta_url`, `cta_label`, `preheader`, `message?`, `sender_name?`, `sender_initials?`, `sent_at?`, `unsubscribe_url` |
| `GenericEmail` | `base` | `subject`, `preheader`, `label?`, `title`, `greeting?`, `body_html`, `body_text`, `cta_url?`, `cta_label?`, `note?`, `footer_reason`, `unsubscribe_url?` |

- Wspólne zmienne uzupełnia Mailer: `year`, `app_url`, `app_url_label` (z konfiguracji).
- `expires_in` po polsku („24 godziny”, „60 minut”) – generować z TTL tokenu.
- `body_html` tylko z zaufanych źródeł (admin/system), nigdy z treści użytkownika.

## 6. Gateway
- Trasa `Notification/{**catch-all}` już jest w Gateway – wystarczy dodać endpointy z § 3.3 w serwisie. Trasy `Identity/` i `Mailer/` też istnieją.
- Cache (Output Cache z Redis): **tylko** `GET /Notification/public` (bez cookie). Wszystko z cookie `token` jest już omijane – zostawić.
- CORS: origin frontendu + aplikacji mobilnej Capacitor (`capacitor://localhost`, `https://localhost`) z `AllowCredentials`.

## 6a. Start aplikacji (ekran ładowania)
Przy wejściu front pokazuje splash i równolegle woła: `GET /Identity/me`, `GET /FeatureFlags/…`, a potem
`GET /Notification/unread-count` (zalogowany) albo `GET /Notification/public` (gość). Limit po stronie frontu: 10 s, potem ekran błędu.
- `GET /Identity/me` dla gościa → szybkie **401 bez zapytania do bazy** (już jest dla `IsAuthorized` – utrzymać), cel < 100 ms.
- Te endpointy nie mogą zależeć od wolnych usług (np. Mailer/RabbitMQ); błąd Notification nie powinien wpływać na `me`.
- Opcjonalnie później: jeden endpoint zbiorczy `GET /bootstrap` w Gateway (agregacja), jeśli liczba zapytań na starcie urośnie.

## 7. Formularze bez konta (do decyzji, gdzie umieścić)
- **„Zaproponuj moduł”** (strona startowa, pole „Twój pomysł na moduł”): `POST /ideas` `{ text (≤500) }`, anonimowo,
  limit np. 5 / godzinę na IP, honeypot. Zapis + lista dla admina; opcjonalnie podziękowanie jako powiadomienie `admin` do autora, jeśli zalogowany.
- **Kontakt z `/cv`**: `POST /contact` `{ name, email, type: zlecenie|open-source|konsultacje|inne, message (≤2000) }`,
  limit + honeypot → e-mail do właściciela (szablon `base`), opcjonalnie potwierdzenie do nadawcy.

## 8. Konfiguracja (appsettings / sekrety)
```
Frontend:   BaseUrl, ConfirmEmailPath (np. "/potwierdz"), ResetPasswordPath (np. "/reset-hasla"), SettingsPath (np. "/app/ustawienia")
Mail:       From, AppUrl, AppUrlLabel
Tokens:     EmailConfirmationTtl = 24h, PasswordResetTtl = 60m
Auth:       SessionJwtLifetime = 12h, RememberMeLifetime = 30d
Limits:     Login, ForgotPassword, ResendConfirmation, Messages, Ideas, Contact
```
Ścieżki muszą zgadzać się z routerem frontendu (sprawdzić w `frontend/apps/web` – mogą być angielskie, np. `/login`, `/register`).

## 9. Kody błędów dla frontu

| `code` | HTTP | Kiedy |
|---|---|---|
| `VALIDATION_FAILED` | 400 | błędy pól (`errors: { field: [..] }`) |
| `INVALID_CREDENTIALS` | 401 | złe dane logowania |
| `EMAIL_NOT_CONFIRMED` | 403 | logowanie przed potwierdzeniem |
| `TOKEN_INVALID` / `TOKEN_EXPIRED` | 400 | linki z e-maili |
| `TOO_MANY_ATTEMPTS` | 429 | limity (z `Retry-After`) |
| `NOT_FOUND` | 404 | powiadomienie / odbiorca nie istnieje |
| `FORBIDDEN` | 403 | brak roli (admin) lub cudze zasoby |

## 10. Pytania otwarte
- [x] `Username` przy rejestracji – usunięty (2026-12-05), nazwisko wymagane.
- [ ] Czasy sesji: 12 h / 30 dni OK?
- [ ] Adres nadawcy e-maili i domena (`fr-tech.pl`?), SPF/DKIM.
- [ ] Gdzie umieścić `ideas` i `contact` (Notification, nowy serwis Feedback, czy Identity)? Odłożone 2026-12-05: formularze mogą się zmienić, na razie bez backendu.
- [ ] Blokowanie i zgłaszanie użytkowników w wiadomościach.
- [ ] Licznik powiadomień: polling czy SSE/SignalR od razu?
- [ ] Panel admina do tworzenia ogłoszeń – na razie tylko API/Swagger?
- [ ] Czy po potwierdzeniu e-maila logować użytkownika automatycznie?

## 11. Kolejność prac (sugerowana)
1. Kontrakty e-maili w osobnym projekcie + Handlebars w Mailer (szablony z `emails/`), test wysyłki przez RabbitMQ i SMTP.
2. ActionTokens: nowe typy tokenów, hash, `[Authorize]`.
3. Identity: rejestracja (imię, zgoda), potwierdzenie + resend, „Zapamiętaj mnie”, reset hasła, `me`, preferencje, unsubscribe.
4. Notification: model + migracje, endpointy § 3.3, role admin, e-maile o powiadomieniach.
5. Gateway: trasy, cache dla `/Notification/public`, CORS.
6. Formularze `ideas` / `contact`, testy (dziś są tylko szablonowe `UnitTest1.cs`).
