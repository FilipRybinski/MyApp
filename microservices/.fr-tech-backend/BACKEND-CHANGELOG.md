# Zmiany w założeniach backendu FR-TECH

Najnowsze na górze. Każdy wpis to zmiana w designie/specyfikacji, która wymaga pracy po stronie backendu. Szczegóły: `BACKEND-FR-TECH.md`.

## 2026-12-05 – snackbar na froncie (informacyjnie)
- Front pokazuje wynik akcji w snackbarze (bez przycisków akcji) i tłumaczy błędy po polu `code` z `{ code, reason }` – tabela tłumaczeń po stronie frontu.
  Nowe kody błędów domenowych (np. `UserNotFound`) zgłaszaj w tym changelogu, żeby front dodał komunikaty. 503 `InternalClient` = ogólny błąd.
- Bez zmian w API.

## 2026-12-05 – preferencje zrobione w Identity
- `POST /Identity/UpdatePreferences` i `IdentityDto.preferences` działają (§ 0, § 2.5). Zamiast nowych kolumn w `Identities` – osobna tabela
  `UserPreferences` w relacji 1–1 (klucz = id użytkownika, kasowana razem z kontem); istniejące konta dostały `dark`/`pl`/`true`.
- `SignUp` przyjmuje opcjonalne `language` (np. język wybrany przez gościa w navbarze), inaczej decyduje `Accept-Language`.
- Wypisanie: `POST /Identity/Unsubscribe { token }` (zamiast `GET` z § 2.5 – GET ze skutkiem uboczny odpalają skanery linków), link do strony frontu `/unsubscribe?token=…`.
- E-maile w języku użytkownika: szablony EN, `Language` w kontraktach Mailera; Identity i Notification przekazują język odbiorcy.

## 2026-12-05 – preferencje użytkownika + stan wdrożenia
- **Nowe:** preferencje w Identity – `theme` (light/dark/system), `language` (pl/en), `emailNotifications`; zwracane w `IdentityDto.preferences`
  z `GET /Identity/IsAuthorized`, zapis `POST /Identity/UpdatePreferences` (częściowy, wołany przy każdej zmianie w UI) – § 2.5.
  Migracja: nowe kolumny z domyślnymi (`dark`, język z `Accept-Language` albo `pl`, `true`). `language` wybierze później wersję językową e-maili.
- Dopisany § 0 „Stan wdrożenia”: lista działających endpointów Identity i kodów błędów (`InvalidAccountLink`, `EmailNotConfirmed`) –
  pierwotne nazwy z § 2 i § 9 są nieaktualne tam, gdzie się różnią. Front już korzysta z działającego kontraktu.

## 2026-12-05 – ekran ładowania aplikacji
- Front przy starcie woła równolegle `me`, flagi i powiadomienia z limitem 10 s – endpointy muszą być szybkie i niezależne od siebie (§ 6a).

## 2026-12-05 – ekrany „Nowe hasło” i „Adres potwierdzony”
- `POST /Identity/confirm-email` zwraca `{ email }` (pokazywany na ekranie potwierdzenia); pytanie otwarte: auto-logowanie po potwierdzeniu – § 2.2, § 10.
- `GET /Identity/password/reset/validate` zwraca `{ maskedEmail }` dla formularza nowego hasła – § 2.4.

## 2026-12-05 – ekran „Link wygasł”
- Front pokazuje osobny ekran dla wygasłego/użytego linku – Identity musi rozróżniać `TOKEN_EXPIRED` i `TOKEN_INVALID` (§ 9).
- Nowy endpoint `GET /Identity/password/reset/validate?token=…` (sprawdzenie tokenu przed formularzem nowego hasła) – § 2.4.
- Ponowna wysyłka (`confirm-email/resend`, `password/forgot`) bez zdradzania, czy konto istnieje; limity z `Retry-After` – § 2.2.

## 2026-12-05 – pierwsza wersja założeń
- Identity: rejestracja z imieniem i zgodą, potwierdzenie e-maila (+ ponowna wysyłka), „Zapamiętaj mnie”, reset hasła, `GET me`, preferencja i wypisanie z e-maili.
- ActionTokens: typy `EmailConfirmation` (24 h), `PasswordReset` (60 min), `Unsubscribe`.
- Mailer: szablony Handlebars z `frontend/.fr-tech-design/emails/` (confirm-email, reset-password, notification, base), HTML + tekst.
- Notification: powiadomienia publiczne i osobiste (aktualizacje, ogłoszenia/wiadomości admina, wiadomości użytkownik → użytkownik),
  przeczytane, usuwanie z „Cofnij”, licznik nieprzeczytanych, publiczny endpoint dla gości (cache w Gateway).
- Formularze „Zaproponuj moduł” i kontakt z `/cv` – do decyzji, w którym serwisie.
