# FR-TECH – specyfikacja wdrożenia frontendu

Ten dokument opisuje projekt graficzny przygotowany w makietach i jak przenieść go do aplikacji.
Źródłem prawdy dla wyglądu są pliki w `mockups/` (kolory, odstępy, teksty), a dla kolorów `theme/fr-tech-theme.css`.

> Pliki `mockups/*.dc.html` to **źródła makiet**, nie kod produkcyjny. Używają własnej składni szablonów
> (`{{ }}`, `<sc-for>`, `<sc-if>`, `<x-dc>`). Czytaj je jako referencję stylów i treści — nie kopiuj składni.

---

## 1. Stack

- **Angular** (standalone components, Signals, nowy control flow `@if` / `@for`)
- **ZardUI** – biblioteka komponentów w stylu shadcn/ui dla Angulara
- **Tailwind CSS v4**
- Fonty: **Inter** (tekst), **Space Grotesk** (nagłówki i logo) – Google Fonts
- Ikony: obrysowe w stylu Lucide (stroke ≈ 1.8, zaokrąglone końce)

Jeśli projekt jeszcze nie istnieje albo nie ma ZardUI – zainstaluj i skonfiguruj ZardUI zgodnie z jego oficjalną dokumentacją,
a komponenty dodawaj jego CLI. Sprawdź w dokumentacji ZardUI dokładne nazwy komponentów i zmiennych motywu.

## 2. Motyw i tryb jasny/ciemny

- Wklej `theme/fr-tech-theme.css` do globalnego `styles.css` (po `@import "tailwindcss";`).
  Nazwy zmiennych są w konwencji shadcn/ui; dopasuj, jeśli konfiguracja ZardUI używa innych.
- Tryb ciemny = klasa **`.dark` na `<html>`**.
- **ThemeService** (signal): `theme: 'light' | 'dark'`, metoda `toggle()`, zapis w `localStorage`.
  Domyślnie: **ciemny**. Przy starcie ustaw klasę przed pierwszym renderem (bez mignięcia jasnego motywu).
- Zmiana motywu: płynne przejście kolorów ~150 ms (`transition: background-color, color, border-color`).
- W kodzie **nie wpisuj kolorów hex** – tylko tokeny (`bg-background`, `text-muted-foreground`, `bg-primary`,
  `text-brand`, `border-border` itd.). Wyjątki (stałe kolory) są wypisane na planszy palety (`mockups/Palette.dc.html`).

### Najważniejsze tokeny

| Token | Jasny | Ciemny | Zastosowanie |
|---|---|---|---|
| `--background` | #FFFFFF | #0D1424 | tło strony |
| `--card` | #FFFFFF | #141D31 | karty, formularze |
| `--soft` | #F2F7FF | #101828 | stopki, panel logowania, tło zakładek |
| `--sidebar` | #EFF6FF | #101828 | sidebar panelu |
| `--foreground` | #0A1628 | #EAF0FA | tekst główny |
| `--muted-foreground` | #52607A | #A0AECA | tekst drugorzędny |
| `--primary` | #2563EB | #2557E0 | przyciski główne (tekst biały) |
| `--brand` | #2563EB | #7AA2FF | kolor marki w tekście, linki |
| `--accent` | #DBEAFE | #1C2D50 | hover, aktywny link, tło ikon |
| `--border` | #D6E4F7 | #26344F | ramki, pola |
| `--destructive` | #DC2626 | #F87171 | błędy formularzy, obramowanie błędnego pola, snackbar „Błąd” |
| `--success` | #15803D | #4ADE80 | snackbar „Sukces” |
| `--warning` | #B45309 | #FBBF24 | snackbar „Ostrzeżenie” |
| `--logo-1` / `--logo-2` | #1D4ED8 / #60A5FA | #2F64F0 / #7AA2FF | znak logo |

Promienie: przyciski/pola 8–10 px, karty 12–16 px, pigułki 999 px. Cienie: `--shadow-card`.

## 3. Logo

- Znak: litera **F z 6 zaokrąglonych kafelków + kropka** (siatka 3×3, viewBox 40×40). Pliki w `assets/`:
  - `logo-mark-themed.svg` – kolory z `--logo-1/--logo-2` (używaj inline, aby zmienne działały),
  - `logo-mark-light.svg`, `logo-mark-dark.svg`, `favicon.svg`.
- Napis: **FR** (kolor tekstu) + **-TECH** (`text-brand`), Space Grotesk 700, `letter-spacing: -0.02em`.
- Zrób komponent `<app-logo [size] [showText]>`.

## 4. Routing i widoki

| Ścieżka | Widok | Makieta |
|---|---|---|
| `/` | Strona startowa | `Landing.dc.html` |
| `/cv` | CV i współpraca | `About.dc.html` |
| `/logowanie` | Logowanie | `Login.dc.html` (zakładka Logowanie) |
| `/rejestracja` | Rejestracja | `Login.dc.html` (zakładka Rejestracja) |
| `/confirm-email?token=…` | Potwierdzenie e-maila (link z e-maila) | `ConfirmEmail*`, `ConfirmEmailLoading`, `TokenExpiredConfirm*` |
| `/forgot-password` | „Nie pamiętasz hasła?” – prośba o link | `ForgotPassword*`, `ForgotPasswordSent` |
| `/reset-password?token=…` | Ustawienie nowego hasła (link z e-maila) | `ResetPassword*`, `ResetPasswordDone`, `TokenExpiredReset*` |
| `/unsubscribe?token=…` | Wyłączenie powiadomień e-mail (link z e-maila, bez logowania) | brak makiety – układ jak `ConfirmEmail*` (§ 4.7.2) |
| `/app/preferences` | Preferencje użytkownika (zębatka) | `Preferences*`, `GearPanel`, `GearMobile` |
| `/app` → `/app/pulpit` | Panel aplikacji (sidebar) | `Main.dc.html`, mobile: `MobileMenu.dc.html` |
| `/app/:modul` | pulpit, projekty, wiadomosci, kalendarz, pliki, ustawienia | `Main.dc.html` |

Wszystkie teksty (nagłówki, opisy, etykiety) bierz dosłownie z makiet.

Ścieżki w aplikacji są angielskie (`APP_PATHS` w `@myapp/shared/util-models`, obecnie `/login`, `/register`); polskie nazwy w tabeli
to opis widoku. **`/confirm-email` i `/reset-password` muszą zostać dokładnie takie**: te adresy wstawia backend do linków w e-mailach
(`AccountLinksConfiguration` w `microservices/Identity/Identity.Api/appsettings*.json`). Zmiana ścieżki = zmiana tej konfiguracji.

### 4.1 Publiczny layout (strona startowa, CV)
- **Navbar wycentrowany u góry, nie na całą szerokość** – „pigułka”: ramka `border`, tło `--nav`
  (półprzezroczyste) z `backdrop-blur`, radius 12 px, cień. Zawiera: logo, linki, separator, przełącznik motywu, CTA.
- Tło sekcji powitalnej: wzór kropek (`radial-gradient(var(--dots) 1px, transparent 1px)`, 22 px).
- Stopka z logo, linkami, ©.

### 4.2 Strona startowa (`/`)
1. Hero: znaczek „Darmowe aplikacje webowe dla każdego”, H1 „Przydatne narzędzia nie muszą kosztować.”
   („kosztować” w `text-brand`), opis, przyciski **Załóż darmowe konto** (→ `/rejestracja`) i **Zaproponuj moduł** (→ `#pomysl`),
   trzy korzyści z ikoną ✓.
2. `#moduly` – karta „Już wkrótce / Pierwsze moduły są w drodze” (na razie **bez listy modułów**).
3. `#jak` – „Jak to działa?”: 3 kroki z numerami w kółkach.
4. Dwie karty obok siebie: „Masz pomysł na narzędzie?” z polem tekstowym + przycisk „Wyślij pomysł”;
   niebieska karta „Szukasz programisty?” → `/cv`.

### 4.3 CV i współpraca (`/cv`)
Nagłówek ze zdjęciem (placeholder), statusem „Otwarty na współpracę”, imieniem, rolą, opisem, przyciskami
„Pobierz CV (PDF)” i „Zaproponuj współpracę”. Dwie kolumny: Doświadczenie (oś czasu) + Umiejętności/Projekty |
„Jak możemy współpracować” (3 karty) + formularz kontaktowy (imię, e-mail, rodzaj współpracy – select, wiadomość).
Dane osobowe w nawiasach `[...]` zostaw jako łatwe do podmiany stałe/konfigurację.

### 4.4 Logowanie / rejestracja
- Desktop: dwie kolumny. Lewa (tło `--soft` + kropki): logo, H1 „Darmowe narzędzia. Proste i dla każdego.”, 3 korzyści, ©.
  Prawa: link „Strona główna”, przełącznik motywu, karta formularza (max 420 px).
- W karcie przełącznik zakładek **Logowanie | Rejestracja** (ZardUI Tabs / segmented) – zmiana zakładki zmienia też URL.
- Logowanie: e-mail, hasło (przycisk pokaż/ukryj), „Nie pamiętasz hasła?”, „Zapamiętaj mnie”, „Zaloguj się”.
- Rejestracja: imię, e-mail, hasło (podpowiedź: min. 8 znaków, cyfra), powtórz hasło, zgoda na regulamin i politykę prywatności.
- Reactive Forms + walidacja (wymagane pola, e-mail, długość hasła, zgodność haseł, zaznaczona zgoda).
  Komunikaty błędów pod polami w kolorze `--destructive` (jest już w motywie).
- Backend auth działa (Identity przez Gateway, cookie `token`) – integracja w `libs/auth/data-access`. Kontrakt API: § 4.7.1.
- „Nie pamiętasz hasła?” prowadzi do `/forgot-password`.
- Logowanie z niepotwierdzonym e-mailem: backend zwraca **403 `EmailNotConfirmed`** (dopiero po poprawnym haśle). Pokaż komunikat
  „Potwierdź adres e-mail, aby się zalogować.” + przycisk „Wyślij link ponownie” → `POST /Identity/ResendConfirmationEmail` z e-mailem z formularza,
  potem „Sprawdź skrzynkę” (`role="status"`).
- Po rejestracji użytkownik **nie jest zalogowany** (konto czeka na potwierdzenie). Zamiast przejścia do `/app` pokaż w karcie
  „Sprawdź skrzynkę – wysłaliśmy link na {email}. Link jest ważny 24 godziny.” + „Wyślij ponownie” (ten sam endpoint co wyżej).

### 4.5 Panel aplikacji (`/app`)
- **Sidebar na całą wysokość ekranu** po lewej (szer. ok. 256 px, tło `--sidebar`, prawa ramka):
  góra – logo (wys. 64 px, linia pod spodem); środek – etykieta „Nawigacja” i 6 pozycji z ikonami
  (Pulpit, Projekty, Wiadomości, Kalendarz, Pliki, Ustawienia; aktywna: tło `--primary`, biały tekst);
  dół – przełącznik „Tryb ciemny” (ZardUI Switch) i profil użytkownika (avatar, imię, e-mail).
- Obszar treści: na górze **wycentrowany navbar-pigułka** (linki + przełącznik motywu), pod nim nagłówek zakładki
  (tytuł + opis + „Eksportuj” / „+ Dodaj nowy”) i treść modułu (na razie karty i lista – szkielety z makiety).
- Mobile (< 640 px): sidebar znika; górny pasek z przyciskiem menu (hamburger), logo i przełącznikiem motywu;
  sidebar otwiera się jako **wysuwany panel z lewej na całą wysokość** z przyciemnieniem (`--scrim`) – ZardUI Sheet/Drawer.

### 4.6 Powiadomienia (dzwonek) – wszystkie widoki
- **Dzwonek w prawym górnym rogu** każdego widoku, widoczny dla **zalogowanych i niezalogowanych**:
  strony publiczne i panel – po prawej stronie, obok wycentrowanego navbara (układ 3 kolumn: pusta | navbar | dzwonek);
  logowanie/rejestracja – na końcu górnego paska; mobile panel – ostatni przycisk w górnym pasku.
- Przycisk 44×44 px (ramka `border`, tło `card`) z ikoną dzwonka i **licznikiem nieprzeczytanych** (kółko `primary`, biały tekst, obwódka w kolorze tła).
  `aria-label` np. „Powiadomienia, nowe: 4”, `aria-expanded`.
- Kliknięcie otwiera **dropdown** (szer. 380 px, max `100vw - 32px`, wyrównany do prawej krawędzi dzwonka, radius 14 px, cień):
  - nagłówek „Powiadomienia”,
  - filtry (zakładki): **Wszystkie / Aktualizacje / Wiadomości**,
  - lista (max ~360 px, przewijana): ikona typu, etykieta typu + czas + kropka „nieprzeczytane”, tytuł, treść;
    nieprzeczytane mają tło `accent` (45%), po prawej przycisk **kosza** – usuwa to jedno powiadomienie,
  - **kliknięcie powiadomienia oznacza je jako przeczytane** (znika kropka i podświetlenie, licznik maleje),
  - stan pusty: „Brak powiadomień w tej kategorii.” / „Nie masz żadnych powiadomień.”,
  - pasek akcji na dole (tło `background`), zależnie od stanu:
    - zwykły: **„Oznacz wszystkie jako przeczytane”** · **„Usuń wszystkie”** (nieaktywne, gdy nie ma czego oznaczyć/usunąć),
    - potwierdzenie usunięcia wszystkich: „Usunąć wszystkie powiadomienia?” + „Anuluj” / „Usuń”,
    - po usunięciu (kosz lub wszystkie): „Usunięto N powiadomień.” + **„Cofnij”** (do kolejnej akcji),
  - **bez trybu zaznaczania** (brak checkboxów i „Usuń zaznaczone”),
  - stopka: niezalogowany – „**Zaloguj się**, aby otrzymywać też wiadomości od administratora i innych użytkowników.”;
    zalogowany – „Zobacz wszystkie powiadomienia”.
- Zamykanie: klik poza panelem, ponowny klik w dzwonek, **Esc**.
- **Typy powiadomień:**
  | Typ | Kto widzi | Ikona | Filtr |
  |---|---|---|---|
  | `update` – aktualizacje aplikacji | wszyscy | iskierka, tło `accent` | Aktualizacje |
  | `admin` – ogłoszenie dla wszystkich | wszyscy | megafon | Wiadomości |
  | `admin` – wiadomość do użytkownika | zalogowany | megafon | Wiadomości |
  | `user` – wiadomość od innego użytkownika | zalogowany | avatar z inicjałami (`primary`) | Wiadomości |
- Implementacja: `NotificationService` (signal z listą, licznik `unreadCount`, `markRead(id)`, `markAllRead()`, `remove(id)`, `removeAll()`, `undoRemove()`),
  dla niezalogowanych tylko publiczne powiadomienia, stan przeczytania i usunięcia gościa w `localStorage` (usuwanie u gościa tylko ukrywa powiadomienie lokalnie). Źródło danych – na razie mock;
  przygotuj interfejs `Notification { id, type, audience: 'public' | 'user', title, text, createdAt, read, from? }`.
- Dropdown jako ZardUI Popover / Dropdown Menu (sprawdź dostępny komponent), filtry jako Tabs/ToggleGroup.
- Makiety z otwartym panelem: `NotifPanel`, `NotifLanding`, `NotifMobile` (na kanwie w rzędzie „Powiadomienia”).

### 4.7 E-maile transakcyjne
- Gotowe szablony w `emails/` (Handlebars, HTML + wersja `.txt`): `confirm-email` (potwierdzenie rejestracji),
  `reset-password` (reset hasła), `notification` (powiadomienia) i **uniwersalny `base`** dla każdej innej wiadomości.
- Opis zmiennych i zasad: `emails/README.md`. Podgląd: makiety `EmailConfirm`, `EmailReset`, `EmailNotify` (rząd „E-maile” na kanwie).
- Wysyłka jest po stronie backendu; frontend potrzebuje ekranów docelowych linków (układ jak logowanie, lewy panel ukryty na mobile):
- **Potwierdzenie rejestracji** `/confirm-email?token=…` (makiety `ConfirmEmail*`, `ConfirmEmailLoading`):
  - po wejściu od razu `POST /Identity/ConfirmEmail` – w trakcie stan ładowania (spinner, „Potwierdzamy Twój adres…”, `role="status"`),
  - sukces (204): ikona ✓ na tle `primary`, „Adres e-mail potwierdzony”, adres konta,
    ramka „Co dalej?” z 3 krokami; użytkownik **nie jest zalogowany** po potwierdzeniu, więc główny przycisk to „Zaloguj się”
    (→ `/login`; „Przejdź do aplikacji” tylko, gdy `IsAuthorized` zwraca użytkownika). Adres konta: backend go nie zwraca – pomiń albo pokaż bez adresu,
  - 400 `InvalidAccountLink` → ekran „Link wygasł” (poniżej). Uwaga: drugie kliknięcie tego samego linku też da ten ekran (token jednorazowy),
  - wywołaj `ConfirmEmail` raz na wejście (nie przy każdym renderze / nie przy re-fetch) – token działa tylko raz.
- **Nowe hasło** `/reset-password?token=…` (makiety `ResetPassword*`, `ResetPasswordDone`):
  - backend nie ma endpointu sprawdzającego token bez zużycia: pokaż od razu formularz; zły/wygasły token wyjdzie przy zapisie (400 `InvalidAccountLink` → ekran „Link wygasł”),
  - brak `token` w adresie → od razu ekran „Link wygasł”,
  - formularz: ikona kłódki, „Ustaw nowe hasło”, (zamaskowany adres konta – backend go nie zwraca, pomiń), pole „Nowe hasło” (pokaż/ukryj) z **listą wymagań na żywo**
    („Co najmniej 8 znaków”, „Co najmniej jedna cyfra” – kółko wypełnia się `primary` z ✓), „Powtórz nowe hasło” z błędem
    „Hasła nie są takie same.” (kolor i obramowanie `--destructive`), przycisk „Zapisz nowe hasło” nieaktywny, dopóki warunki nie są spełnione,
  - zapis: `POST /Identity/ResetPassword` `{ token, password }` → 204 → „Hasło zostało zmienione”, przycisk „Zaloguj się”.
    Zdania o wylogowaniu z innych urządzeń **nie pokazuj** – backend tego nie robi (sesje JWT działają do wygaśnięcia).
    Reset potwierdza też adres e-mail (link przyszedł na skrzynkę), więc niepotwierdzone konto po resecie może się zalogować.
- **Ekran „Link wygasł”** (makiety `TokenExpiredConfirm*`, `TokenExpiredReset*`) – pokazywany, gdy backend zwróci 400 `InvalidAccountLink`
  (ten sam ekran dla wygasłego i już użytego linku). Układ jak logowanie (lewy panel z hasłem, na mobile ukryty):
  - ikona zegara (tło `accent`, kolor `brand`), nagłówek: „Link potwierdzający wygasł” / „Link do resetu hasła wygasł”,
  - opis z czasem ważności (24 godziny / 60 minut, „działa tylko raz”),
  - pole **E-mail** + przycisk **„Wyślij nowy link”** → `POST /Identity/ResendConfirmationEmail` lub `POST /Identity/ForgotPassword`,
  - po wysłaniu: komunikat „Sprawdź skrzynkę” (`role="status"`) – **zawsze ten sam**, niezależnie od tego, czy konto istnieje,
    + link „wyślij ponownie”. Backend zawsze odpowiada 204; nowy link najwcześniej po 1 minucie (wcześniejsze prośby są po cichu pomijane,
    bez 429) – zablokuj przycisk „wyślij ponownie” na 60 s z odliczaniem,
  - na dole: „Wróć do logowania” · „Strona główna”; w górnym pasku dzwonek i przełącznik motywu.
- **„Nie pamiętasz hasła?”** `/forgot-password` (makiety `ForgotPassword*`, `ForgotPasswordSent`): układ i komponenty jak `TokenExpiredReset*`, ikona klucza, nagłówek
  „Nie pamiętasz hasła?”, opis „Podaj adres e-mail konta – wyślemy link do ustawienia nowego hasła. Link jest ważny 60 minut i działa tylko raz.”,
  pole E-mail (wstępnie wypełnione, jeśli przyszło z formularza logowania), „Wyślij link” → `POST /Identity/ForgotPassword`, dalej jak wyżej.
- Ustawienia konta: przełącznik „Powiadomienia e-mail” w `/app/preferences`; link `unsubscribe_url` z e-maili prowadzi do `/unsubscribe` (§ 4.7.2).

#### 4.7.1 Kontrakt API Identity (stan backendu 2026-12-05 – używaj tego)
Gateway: `Identity/{**catch-all}` → serwis Identity (w dev nginx/proxy przekazuje `/Identity` do Gateway). Wszystko `POST`, JSON,
`withCredentials` (cookie `token`). Odpowiedzi błędów: domenowe `{ code, reason }`, walidacja ASP.NET ProblemDetails `{ errors: { Field: [..] } }`
(klucze pól z wielkiej litery, np. `Password`, `Email`). Ścieżki i kody poniżej **zastępują** wersje z `BACKEND-FR-TECH.md` (`/Identity/confirm-email`,
`TOKEN_INVALID`, `EMAIL_NOT_CONFIRMED` itp. – tam jest pierwotna propozycja, zaimplementowano tak):

| Endpoint | Body | Sukces | Błędy |
|---|---|---|---|
| `POST /Identity/SignUp` | `{ email, username, name, surname, password, language? }` | 200 `IdentityDto` (bez logowania, wysyłany e-mail z linkiem) | 400 walidacja (`This email is already in use`, `This username is already in use`) |
| `POST /Identity/SignIn` | `{ email, password }` | 200 `IdentityDto` + cookie | 400 `InvalidCredentials`, **403 `EmailNotConfirmed`** |
| `POST /Identity/ConfirmEmail` | `{ token }` | **204** | 400 `InvalidAccountLink` (zły, wygasły, użyty), 400 walidacja (pusty token) |
| `POST /Identity/ResendConfirmationEmail` | `{ email }` | **204 zawsze** (też dla nieistniejącego / potwierdzonego konta) | 400 walidacja (zły format e-maila) |
| `POST /Identity/ForgotPassword` | `{ email }` | **204 zawsze** | 400 walidacja (zły format e-maila) |
| `POST /Identity/ResetPassword` | `{ token, password }` | **204** | 400 `InvalidAccountLink`, 400 walidacja (`Password` min. 8 znaków) |
| `GET /Identity/IsAuthorized` | – | 200 `IdentityDto` albo `null` | – |
| `POST /Identity/UpdatePreferences` | `{ theme?, language?, emailNotifications? }` | 200 pełne `preferences` | 400 walidacja, 401, 404 `UserNotFound` |
| `POST /Identity/Unsubscribe` | `{ token }` (bez logowania) | 200 `{ maskedEmail }` (np. `a•••@przyklad.pl`), powtórka też 200 | 400 `InvalidAccountLink`, 400 walidacja |
| `GET /Identity/Logout` | – | 200 | 401 bez sesji |

- `token` bierz z query (`?token=`) bez zmian (base64url, 43 znaki); nie pokazuj go w UI i nie loguj.
- 503 z kodem `InternalClient` = backend nie mógł połączyć się z innym serwisem → komunikat ogólny „Coś poszło nie tak, spróbuj ponownie”.
- Ważność linków: potwierdzenie 24 h, reset 60 min; oba jednorazowe, nowy link unieważnia poprzedni.
- Walidacja hasła na backendzie to tylko min. 8 znaków (wymaganie „cyfra” z makiety jest dziś tylko po stronie frontu).
- Mock e2e: rozszerz `apps/web-e2e/src/support/identity-mock.ts` o nowe endpointy (sukces, `InvalidAccountLink`, `EmailNotConfirmed`).
- Czego backend jeszcze nie ma (nie wymyślaj endpointów): sprawdzenia tokenu bez zużycia, zwracania e-maila/zamaskowanego adresu,
  „Zapamiętaj mnie” (`rememberMe` jest ignorowane), wylogowania z innych urządzeń, 429 z `Retry-After`, `GET me`.

#### 4.7.2 Wyłączenie powiadomień e-mail `/unsubscribe?token=…`
Link „Zarządzaj powiadomieniami e-mail” w e-mailach o powiadomieniach (backend gotowy 2026-12-05). Działa **bez logowania**.
- Układ i komponenty jak `ConfirmEmail*` (karta na środku, ikona, nagłówek, opis, przyciski), dzwonek i przełącznik motywu/języka w górnym pasku.
- **Nie wołaj API automatycznie przy wejściu** (skanery linków w poczcie otwierają strony i wypisywałyby użytkowników): stan początkowy
  „Wyłączyć powiadomienia e-mail?”, opis „Nie będziemy wysyłać e-maili o nowych powiadomieniach. Powiadomienia w aplikacji zostaną bez zmian.”,
  przycisk główny „Wyłącz powiadomienia e-mail” → `POST /Identity/Unsubscribe { token }` (stan ładowania na przycisku).
- **Sukces:** „Powiadomienia e-mail wyłączone”, opis „Nie wyślemy już e-maili o powiadomieniach na adres {maskedEmail}. Możesz je włączyć ponownie w preferencjach.”,
  przyciski „Przejdź do preferencji” (`/app/preferences`, wymaga logowania) i „Strona główna”. Zalogowany na tym urządzeniu: po sukcesie ustaw
  `emailNotifications = false` w stanie preferencji (albo odśwież `IsAuthorized`).
- **400 `InvalidAccountLink`** (zły, wygasły – ważny 60 dni) lub brak `token`: „Link jest nieaktualny”, opis „Powiadomienia e-mail wyłączysz też w preferencjach konta.”,
  przyciski „Przejdź do preferencji” i „Strona główna”. Inne błędy: snackbar (§ 4.10), przycisk dostępny ponownie.
- Link jest wielokrotny: ponowne wejście i kliknięcie znów daje sukces. `token` nie trafia do UI ani logów; strona `noindex`.
- Ścieżka **`/unsubscribe` musi zostać dokładnie taka** – wstawia ją backend (`AccountLinksConfiguration.UnsubscribeUrl` w Identity).
- Teksty PL i EN (Transloco), mock e2e w `identity-mock.ts` (sukces, `InvalidAccountLink`).

### 4.8 Ekran ładowania aplikacji
Makiety `Splash*`, `SplashError*`. Widoczny przy wejściu, zanim aplikacja ma dane użytkownika.
- **Wygląd:** na środku znak logo (kafelki pulsują po kolei, `animation-delay` co 0,12 s), napis **FR-TECH**, cienki pasek postępu
  (168 × 4 px, nieokreślony – przesuwający się fragment w kolorze `primary`), pod nim status; na dole „Proste narzędzia dla każdego”;
  tło `background` z wzorem kropek. Z `prefers-reduced-motion` – bez animacji (pełny pasek, statyczne logo).
- **Status** (zmienia się co ~1,4 s, `role="status"`): „Wczytywanie aplikacji…” → „Pobieranie Twoich ustawień…” → „Sprawdzanie powiadomień…” → „Prawie gotowe…”.
- **Implementacja:** splash w czystym HTML/CSS w `index.html` (widać go, zanim załaduje się bundle Angulara) + inline'owy skrypt,
  który **przed pierwszym renderem** ustawia klasę `.dark` z `localStorage` (bez mignięcia złego motywu).
  `provideAppInitializer` wykonuje równolegle: `GET /Identity/IsAuthorized` (`null` = gość), `GET /FeatureFlags/…`, dla zalogowanego
  `GET /Notification/unread-count`, dla gościa `GET /Notification/public`; po zakończeniu splash znika (fade 200 ms).
- **Czasy:** minimalnie ~400 ms widoczności (bez migania przy szybkim łączu), limit 10 s – potem stan błędu.
- **Błąd** (`SplashError`): logo bez animacji, „Nie udało się połączyć” w `--destructive`, opis, przycisk „Spróbuj ponownie”
  (ponawia inicjalizację). Gdy tylko `me`/powiadomienia zawiodą, a reszta działa – nie blokuj aplikacji, wpuść jako gościa.
- Aplikacja mobilna (Capacitor): ten sam wygląd po natywnym splash screenie (tło `#0D1424` / `#FFFFFF`, znak logo na środku).

### 4.9 Preferencje użytkownika (zębatka)
Makiety `GearPanel`, `GearMobile`, `Preferences*`.
- **Zębatka tylko dla zalogowanych** – w panelu `/app` po prawej stronie, **obok dzwonka** (kolejność: dzwonek, zębatka; ten sam styl przycisku 44×44).
  Na mobile w górnym pasku: hamburger, logo, dzwonek, zębatka (przełącznik motywu jest w wysuwanym menu).
- Klik → dropdown (`role="menu"`, ~270 px, wyrównany do prawej): nagłówek z avatarem, imieniem i e-mailem (z `IdentityDto`), pozycja **„Preferencje”**
  („Motyw, język i więcej”) → `/app/preferences`. Otwarcie zębatki zamyka dzwonek i odwrotnie. Docelowo tu dojdą kolejne pozycje (np. „Wyloguj”).
- **Widok `/app/preferences`** (w layoucie panelu, sidebar bez aktywnej zakładki): „Konto / Preferencje”, nagłówek, „Zmiany zapisują się automatycznie”,
  znaczek „✓ Zapisano” (`role="status"`) po każdej zmianie. Karty:
  - **Wygląd** – `radiogroup` z 3 kafelkami z podglądem: Jasny / Ciemny / **Systemowy** (`prefers-color-scheme`); wybrany: ramka `primary` + poświata,
  - **Język** – `radiogroup`: PL Polski / EN Angielski (English),
  - **Powiadomienia** – przełącznik „Powiadomienia e-mail”,
  - dopisek „Kolejne opcje pojawią się tutaj wkrótce.”
- **Synchronizacja z górnym paskiem:** przycisk słońce/księżyc i nowy przycisk **„PL / EN”** w navbarze zmieniają te same ustawienia
  co widok preferencji (jeden stan w `PreferencesService` – signal). Przycisk motywu przy trybie „Systemowy” przełącza na jawny jasny/ciemny.
- **Zapis (backend gotowy, 2026-12-05):** preferencje są w `IdentityDto.preferences` `{ theme, language, emailNotifications }`
  (odpowiedzi `SignIn`, `SignUp`, `IsAuthorized`), zapis `POST /Identity/UpdatePreferences` `{ theme?, language?, emailNotifications? }` → 200 pełne `preferences`
  (400 walidacja, 401, 404 `UserNotFound`). Zalogowany – zapis optymistyczny przy każdej zmianie (widok i przyciski w navbarze), przy błędzie przywróć
  poprzednią wartość i pokaż snackbar „Nie udało się zapisać” (§ 4.10); kopia w `localStorage`. Gość – tylko `localStorage`.
  Przy starcie (§ 4.8) wartości z `IsAuthorized` mają pierwszeństwo. Przy rejestracji wyślij w `SignUp` pole `language` (język wybrany w navbarze).
- **Język:** przygotuj i18n (np. `@angular/localize` albo Transloco) – na razie tylko PL, EN do uzupełnienia; atrybut `lang` na `<html>` zgodny z wyborem.
- **Przycisk języka w navbarze** jest we wszystkich widokach (także dla gości i na logowaniu/rejestracji). Na mobile stron publicznych
  przeniesiony do rozwijanego menu (pozycja „Język … PL”), w panelu mobile – do wysuwanego menu pod „Tryb ciemny”.

### 4.10 Snackbar – wynik akcji z backendu
Makiety `Snackbar*` (z przyciskami do podglądu wariantów), w użyciu: `Preferences*` (każda zmiana → „Zapisano zmiany”).
- **Wygląd:** karta 380 px (`card`, ramka `border`, radius 12, cień), ikona 32 px w kolorowym kwadracie, tytuł (600) + opis (`muted-foreground`),
  przycisk zamknięcia ✕, u dołu pasek czasu (3 px) do automatycznego zniknięcia. **Bez przycisków akcji** (żadnego „Cofnij” ani „Spróbuj ponownie”). Wejście: fade + 8 px w górę (220 ms).
- **Miejsce:** desktop – prawy dolny róg (24 px od krawędzi); mobile (< 640 px) – na dole, na całą szerokość z marginesem 12 px. Maks. **4 naraz** (po jednym z każdego wariantu;
  najstarszy znika), nad dropdownami (`z-index` wyżej niż dzwonek/zębatka).
- **Warianty:**

  | Wariant | Kolor ikony / paska | Kiedy | Znika | `role` |
  |---|---|---|---|---|
  | Sukces | `--success` | 2xx po akcji użytkownika (zapis, wysłanie, usunięcie) | 5 s | `status` |
  | Błąd | `--destructive` | 5xx, brak sieci, 503 `InternalClient`, kody domenowe bez miejsca w formularzu | **nie znika sam** – zamyka użytkownik | `alert` |
  | Informacja | `brand` | neutralny wynik (np. „Link został wysłany”) | 5 s | `status` |
  | Ostrzeżenie (warning) | `--warning` | offline, 401 w trakcie pracy („Sesja wygasła – zaloguj się ponownie”), limity | 8 s | `status` |

- **Bez snackbara:** błędy walidacji (400 ProblemDetails) → pod polem formularza; błędy, które mają już własny ekran
  (`InvalidAccountLink` → „Link wygasł”, `EmailNotConfirmed` → komunikat w karcie logowania).
- **Implementacja:** `SnackbarService` (signal z kolejką, `success()`, `error()`, `info()`, `warning()`), komponent hosta w layoucie aplikacji
  (jeden na całą aplikację), `HttpInterceptor` mapujący błędy HTTP / `{ code, reason }` na komunikaty po polsku (tabela tłumaczeń kodów w jednym pliku).
  Sukcesy wywołuje konkretna akcja (nie interceptor), żeby treść była konkretna. `prefers-reduced-motion` → bez animacji i paska.
- Przykładowe treści: „Zapisano zmiany” / „Twoje preferencje zostały zaktualizowane.”, „Nie udało się zapisać” / „Serwer nie odpowiada. Spróbuj ponownie za chwilę.”,
  „Link został wysłany” / „Sprawdź skrzynkę – link jest ważny przez 60 minut.”, „Brak połączenia z internetem” / „Zmiany zapiszemy, gdy połączenie wróci.”

## 5. Responsywność (wspólne zasady)
- Breakpoint mobilny: **640 px**.
- Navbar publiczny na mobile: tylko logo, przełącznik motywu, hamburger → rozwijane menu pod paskiem z linkami i CTA.
- H1 na mobile ≈ 38 px, boczne odstępy 16 px, karty i przyciski jedna pod drugą.
- Logowanie/rejestracja na mobile: lewa kolumna ukryta, małe logo nad formularzem.
- Cele dotykowe min. 44 px.

## 6. Dostępność
- Prawdziwe `<button>`, `<a href>`, `<label for>` przy polach; `aria-label` przy przyciskach z samą ikoną.
- Przełącznik motywu: `role="switch"` + `aria-checked` (w sidebarze) lub `aria-label` (ikona).
- Widoczny focus (`--ring`), kontrast tekstu ≥ 4.5:1 (sprawdzony na planszy palety).

## 7. Kolejność prac (sugerowana)
1. Konfiguracja: Tailwind v4 + ZardUI + fonty + motyw + ThemeService + favicon.
2. Komponenty wspólne: Logo, ThemeToggle, PublicNavbar (z menu mobilnym), Footer.
3. Strona startowa → CV → logowanie/rejestracja.
4. Panel `/app` z sidebarem, routingiem zakładek i widokiem mobilnym.
5. Powiadomienia: NotificationService + dzwonek z dropdownem we wszystkich layoutach; ekrany `/potwierdz` i `/reset-hasla`.
6. Przegląd: oba motywy, szerokości 390 / 768 / 1440 px, nawigacja klawiaturą.
