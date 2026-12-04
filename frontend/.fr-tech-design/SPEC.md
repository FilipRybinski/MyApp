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
| `/app` → `/app/pulpit` | Panel aplikacji (sidebar) | `Main.dc.html`, mobile: `MobileMenu.dc.html` |
| `/app/:modul` | pulpit, projekty, wiadomosci, kalendarz, pliki, ustawienia | `Main.dc.html` |

Wszystkie teksty (nagłówki, opisy, etykiety) bierz dosłownie z makiet.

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
  Komunikaty błędów pod polami. **Uwaga:** paleta nie ma jeszcze koloru błędu – dodaj `--destructive` (np. jasny #DC2626 / ciemny #F87171)
  i dopisz go do motywu.
- Backend auth nie jest częścią tego zadania – przygotuj `AuthService` z metodami `login()` / `register()` jako stub.

### 4.5 Panel aplikacji (`/app`)
- **Sidebar na całą wysokość ekranu** po lewej (szer. ok. 256 px, tło `--sidebar`, prawa ramka):
  góra – logo (wys. 64 px, linia pod spodem); środek – etykieta „Nawigacja” i 6 pozycji z ikonami
  (Pulpit, Projekty, Wiadomości, Kalendarz, Pliki, Ustawienia; aktywna: tło `--primary`, biały tekst);
  dół – przełącznik „Tryb ciemny” (ZardUI Switch) i profil użytkownika (avatar, imię, e-mail).
- Obszar treści: na górze **wycentrowany navbar-pigułka** (linki + przełącznik motywu), pod nim nagłówek zakładki
  (tytuł + opis + „Eksportuj” / „+ Dodaj nowy”) i treść modułu (na razie karty i lista – szkielety z makiety).
- Mobile (< 640 px): sidebar znika; górny pasek z przyciskiem menu (hamburger), logo i przełącznikiem motywu;
  sidebar otwiera się jako **wysuwany panel z lewej na całą wysokość** z przyciemnieniem (`--scrim`) – ZardUI Sheet/Drawer.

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
5. Przegląd: oba motywy, szerokości 390 / 768 / 1440 px, nawigacja klawiaturą.
