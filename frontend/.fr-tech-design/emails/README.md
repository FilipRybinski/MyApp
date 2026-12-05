# Szablony e-maili FR-TECH

Szablony w składni **Handlebars** (`{{zmienna}}`, `{{{html}}}`, `{{#if x}}…{{/if}}`). Każdy ma wersję HTML i tekstową (`.txt`) –
wysyłaj obie jako `multipart/alternative`.

HTML jest zbudowany na tabelach z inline'owymi stylami, szerokość 600 px, więc działa w Gmailu, Outlooku, Apple Mail i na telefonach.
Logo to tabelka z kolorowych komórek (bez obrazków), dzięki czemu wyświetla się od razu, nawet gdy obrazki są blokowane.
Tryb ciemny: klienci obsługujący `prefers-color-scheme` (np. Apple Mail, iOS) dostają ciemne kolory z palety FR-TECH.

| Plik | Kiedy |
|---|---|
| `base.html` | **uniwersalny** – dowolna wiadomość (ogłoszenia, informacje, nowe szablony) |
| `confirm-email.html` | potwierdzenie adresu po rejestracji |
| `reset-password.html` | reset hasła |
| `notification.html` | powiadomienie (aktualizacja, wiadomość od administratora lub użytkownika) |

## Zmienne wspólne (wszystkie szablony)

| Zmienna | Przykład |
|---|---|
| `year` | `2026` |
| `app_url` / `app_url_label` | `https://fr-tech.pl` / `fr-tech.pl` |

## base.html

| Zmienna | Wymagana | Opis |
|---|---|---|
| `subject` | ✅ | tytuł wiadomości (`<title>`) |
| `preheader` | ✅ | tekst podglądu w skrzynce (~90 znaków) |
| `label` | – | mała etykieta nad tytułem, np. „Aktualizacja” |
| `title` | ✅ | nagłówek |
| `greeting` | – | np. „Cześć Anna,” |
| `body_html` | ✅ | treść w HTML (`<p style="margin:16px 0 0">…</p>`), wstawiana bez escapowania – tylko zaufana treść |
| `body_text` | ✅ | treść dla wersji `.txt` |
| `cta_url` / `cta_label` | – | przycisk |
| `note` | – | ramka z dodatkową informacją |
| `footer_reason` | ✅ | „Otrzymujesz tę wiadomość, ponieważ…” |
| `unsubscribe_url` | – | link „Zarządzaj powiadomieniami e-mail” |

## confirm-email.html
`name`, `email`, `confirm_url`, `expires_in` (np. „24 godziny”).

## reset-password.html
`name`, `email`, `reset_url`, `expires_in` (np. „60 minut”), opcjonalnie `request_info` (data, przeglądarka, system).

## notification.html
`name`, `notification_label` (np. „Nowa wiadomość”, „Aktualizacja”, „Wiadomość od administratora”), `notification_title`,
`notification_text`, `cta_url`, `cta_label`, `preheader`, opcjonalnie `message` + `sender_name`, `sender_initials`, `sent_at`
(cytat wiadomości od użytkownika/administratora), `unsubscribe_url`.

## Zasady
- Tematy: „Potwierdź swój adres e-mail – FR-TECH”, „Reset hasła – FR-TECH”, „{notification_title} – FR-TECH”.
- Linki z tokenami: jednorazowe, z datą ważności podaną w treści (`expires_in`).
- Treść od użytkowników (`message`, `sender_name`) zawsze escapowana – używaj `{{ }}`, nigdy `{{{ }}}`.
- Powiadomienia e-mail tylko dla zalogowanych użytkowników z włączoną zgodą; zawsze z `unsubscribe_url`.
- Podgląd: makiety `EmailConfirm`, `EmailReset`, `EmailNotify` na kanwie (rząd „E-maile”).
