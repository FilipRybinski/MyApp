# Zmiany w designie FR-TECH

Najnowsze na górze. Każdy wpis to zmiana na kanwie z makietami, którą trzeba przenieść do kodu.

## 2026-12-05 – wyłączenie powiadomień e-mail
- Nowa trasa **`/unsubscribe?token=…`** (link z e-maili o powiadomieniach, bez logowania): potwierdzenie przyciskiem → `POST /Identity/Unsubscribe`,
  sukces z zamaskowanym adresem, „Link jest nieaktualny”. Brak makiety – układ jak `ConfirmEmail*`. SPEC.md § 4 (tabela tras), § 4.7.1, § 4.7.2.
- E-maile od backendu przychodzą w języku z preferencji użytkownika (PL/EN), więc wysyłaj `language` w `SignUp` i zapisuj zmianę języka przez `UpdatePreferences` (§ 4.9).

## 2026-12-05 – snackbar
- Nowy komponent snackbar (sukces, błąd, informacja, ostrzeżenie) dla wyników zapytań do backendu – **bez przycisków akcji**, tylko zamknięcie ✕. SPEC.md § 4.10.
- **Nowe tokeny w motywie: `--success`, `--warning`** – zaktualizuj `theme/fr-tech-theme.css`.
- Preferencje: znaczek „✓ Zapisano” zastąpiony snackbarem „Zapisano zmiany”.
- Wariant **ostrzeżenie (warning)** widoczny w makiecie od razu; limit dymków naraz: **4**.
- Makiety: `Snackbar`, `SnackbarMobile`, odświeżone `Preferences`, `PreferencesMobile`.
- **Preferencje mają już backend:** `IdentityDto.preferences` + `POST /Identity/UpdatePreferences`, `SignUp` przyjmuje `language` – SPEC.md § 4.7.1 i § 4.9 (zamiast zapisu tylko w `localStorage`).

## 2026-12-05 – „Nie pamiętasz hasła?”
- Makiety `/forgot-password`: `ForgotPassword`, `ForgotPasswordMobile` (formularz z wpisanym e-mailem z logowania) i `ForgotPasswordSent` („Sprawdź skrzynkę”).
- Na ekranach z „wyślij ponownie” (to i „Link wygasł”) jest odliczanie **60 s** („wyślij ponownie za 0:57”), zgodnie z backendem (nowy link najwcześniej po 1 min).
- Link „Nie pamiętasz hasła?” na logowaniu prowadzi do tego widoku. SPEC.md § 4 (tabela tras) i § 4.7.

## 2026-12-05 – preferencje użytkownika
- Zębatka obok dzwonka (tylko zalogowani) z menu „Preferencje”; nowy widok `/app/preferences`: motyw (jasny/ciemny/systemowy), język (PL/EN), powiadomienia e-mail.
- Nowy przycisk **„PL / EN”** w navbarze wszystkich widoków; motyw i język z navbara i z preferencji to ten sam stan (`PreferencesService`).
- Zapis na razie tylko w `localStorage` – backend preferencji jest zgłoszony w `microservices/.fr-tech-backend/BACKEND-CHANGELOG.md`.
- Panel mobile: w górnym pasku zamiast przełącznika motywu jest zębatka (motyw i język w wysuwanym menu).
- Makiety „Nowe hasło” i „Adres potwierdzony” dopasowane do kontraktu z § 4.7.1: bez adresu e-mail, bez zdania o wylogowaniu innych urządzeń,
  na ekranie potwierdzenia główny przycisk „Zaloguj się”.
- `SPEC.md`: dodane § 4.9 i trasa `/app/preferences`, § 4.8 używa `IsAuthorized` zamiast nieistniejącego `GET /Identity/me`. Wcześniejsze zmiany w § 4.4 i § 4.7 (kontrakt API Identity) zostały zachowane.
- Makiety: `Preferences`, `PreferencesMobile`, `GearPanel`, `GearMobile` + odświeżone wszystkie widoki z navbarem.

## 2026-12-05 – ekran ładowania aplikacji
- Splash przy starcie: animowane logo, FR-TECH, pasek postępu, zmieniający się status; stan błędu „Nie udało się połączyć” + „Spróbuj ponownie”.
- Inicjalizacja w `provideAppInitializer` (me, flagi, powiadomienia), splash w `index.html`, motyw ustawiany przed renderem. SPEC.md § 4.8.
- Makiety: `mockups/Splash.dc.html`, `SplashMobile.dc.html`, `SplashError.dc.html`.

## 2026-12-05 – nowe hasło i potwierdzenie rejestracji
- Ekran „Ustaw nowe hasło” z wymaganiami na żywo, błędem niezgodnych haseł i stanem „Hasło zostało zmienione” – makiety `ResetPassword*`, `ResetPasswordDone`.
- Ekran „Adres e-mail potwierdzony” ze stanem ładowania i „Co dalej?” – makiety `ConfirmEmail*`, `ConfirmEmailLoading`.
- **Nowy token w motywie: `--destructive`** (jasny #DC2626, ciemny #F87171) – zaktualizuj `theme/fr-tech-theme.css` w projekcie. SPEC.md § 2, § 4.7.

## 2026-12-05 – ekran „Link wygasł”
- Nowy ekran dla wygasłego lub już użytego linku z e-maila (potwierdzenie adresu i reset hasła) z formularzem „Wyślij nowy link”.
- Makiety: `mockups/TokenExpiredConfirm.dc.html`, `TokenExpiredReset.dc.html` (+ wersje mobilne). SPEC.md § 4.7.

## 2026-12-05 – szablony e-maili
- Nowy folder `emails/`: `base` (uniwersalny), `confirm-email`, `reset-password`, `notification` – HTML + `.txt`, składnia Handlebars, opis w `emails/README.md`.
- SPEC.md § 4.7: do zrobienia na froncie ekrany `/potwierdz?token=…` i `/reset-hasla?token=…` oraz przełącznik „Powiadomienia e-mail” w ustawieniach.

## 2026-12-05 – uproszczenie usuwania powiadomień
- **Usunięto tryb zaznaczania** (przycisk „Zaznacz”, checkboxy, „Usuń zaznaczone”) – jeśli został zaimplementowany, usuń go.
- Zostaje: kosz przy każdym powiadomieniu, „Oznacz wszystkie jako przeczytane”, „Usuń wszystkie” (z potwierdzeniem) i „Cofnij”.
- Makieta `mockups/NotifSelect.dc.html` została usunięta. SPEC.md § 4.6 zaktualizowany.

## 2026-12-05 – usuwanie powiadomień
- Przy każdym powiadomieniu przycisk kosza (usuń jedno).
- Tryb „Zaznacz”: checkboxy, „Zaznacz/Odznacz wszystkie”, „Usuń zaznaczone (N)”, „Anuluj”.
- „Usuń wszystkie” z potwierdzeniem; po każdym usunięciu komunikat z „Cofnij”.
- Pasek akcji na dole dropdownu („Oznacz wszystkie jako przeczytane” przeniesione z nagłówka).
- Kliknięcie w powiadomienie = oznaczenie jako przeczytane (bez zmian, doprecyzowane w SPEC).
- Nowa makieta: `mockups/NotifSelect.dc.html`. SPEC.md § 4.6 zaktualizowany.

## 2026-12-05 – powiadomienia
- Dodano dzwonek powiadomień w prawym górnym rogu wszystkich widoków (publiczne, panel, logowanie/rejestracja, mobile) – SPEC.md § 4.6.
- Nowe makiety: `mockups/NotifPanel.dc.html`, `NotifLanding.dc.html`, `NotifMobile.dc.html`.
- Paleta: nowe kolory stałe – cień dropdownu `rgba(10,22,40,.22)`, tło nieprzeczytanego powiadomienia (`--accent` 45%).
- SPEC.md § 7: nowy etap „Powiadomienia”.

## 2026-12-04 – wersja początkowa
- Strona startowa, CV i współpraca, logowanie/rejestracja, panel aplikacji z sidebarem; wersje desktop i mobile, tryb jasny i ciemny.
- Logo „pixel F”, motyw `theme/fr-tech-theme.css`, paleta kolorów.
