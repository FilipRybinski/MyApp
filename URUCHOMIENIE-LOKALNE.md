# FR-TECH: uruchomienie i testy lokalnie

Dwa warianty, oba na tej samej infrastrukturze w Dockerze (`deploy/local/docker-compose.yml`):

| Wariant | Kiedy | Aplikacja |
|---|---|---|
| **A. Kod z IDE** | codzienna praca, debugowanie | http://localhost:4200 |
| **B. Cały stos w Dockerze** | sprawdzenie obrazów przed wdrożeniem | http://localhost:8080 |

Nie uruchamiaj obu naraz: dzielą bazy i kolejki RabbitMQ, więc serwis z IDE i z Dockera zabierałyby sobie wiadomości.

## Wymagania

- Docker Desktop
- .NET 11 SDK
- Node 24 (`nvm use 24.23.0`, plik `frontend/.nvmrc`); systemowy Node 23 jest za stary dla części narzędzi

## A. Kod z IDE

1. Infrastruktura (Postgres, RabbitMQ, Redis):
   ```powershell
   cd Y:\MyApp\deploy\local
   docker compose up -d
   ```
2. Backend: w Riderze konfiguracja **`Backend`** (▶ przy liście konfiguracji). Uruchamia 6 serwisów z profilem `http`
   (`.run/Backend*.run.xml`; ten sam zestaw jako profil multi-launch w `MyApp.slnLaunch`).
   Bez Ridera: `dotnet run --project microservices/<X>/<X>.Api --launch-profile http` dla każdego serwisu.
3. Frontend:
   ```powershell
   cd Y:\MyApp\frontend
   nvm use 24.23.0
   npx nx serve web
   ```
4. http://localhost:4200. `nx serve` przekazuje `/Identity`, `/Notification` (z WebSocketem), `/FeatureFlags` do Gateway :5170.

Ustawienia: `appsettings.Development.json` każdego serwisu i `microservices/Shared/Shared.Infrastructure/sharedSettings.Development.json`.
Serwisy same tworzą bazy i wykonują migracje przy starcie.

## B. Cały stos w Dockerze

```powershell
cd Y:\MyApp\deploy\local
docker compose --profile apps up -d            # z obrazów, które już są
docker compose --profile apps up -d --build    # po zmianach w kodzie: zbuduj obrazy od nowa
docker compose --profile apps down             # zatrzymaj (zostaw infrastrukturę: potem `docker compose up -d`)
```

- Konfiguracja jak na produkcji (`ASPNETCORE_ENVIRONMENT=Production`), wartości w `deploy/local/config/`.
- Budowanie obrazu uruchamia testy: backend jednostkowe, frontend lint, testy, build i e2e (kilka minut).
- Obraz frontendu nie zbuduje się, jeśli pliki nie są sformatowane. Przed `--build`:
  `cd Y:\MyApp\frontend; npx nx format:write`.

## Adresy i porty

| Co | Adres |
|---|---|
| Aplikacja (A / B) | http://localhost:4200 / http://localhost:8080 |
| Gateway (A / B) | http://localhost:5170 / http://localhost:5080 |
| Swagger serwisu (A) | `http://localhost:<port>/swagger` |
| Identity / ActionTokens / Mailer / Notification / FeatureFlags (A) | 5165 / 5228 / 5169 / 5140 / 5289 |
| Postgres | `localhost:5432`, `postgres` / `postgres` |
| RabbitMQ (panel) | http://localhost:15672, `guest` / `guest` |
| Redis | `localhost:6379` |

## Maile

Lokalnie maile nie wychodzą: zapisują się jako pliki `.eml` (otwórz w przeglądarce lub Outlooku i kliknij link).

| Wariant | Katalog |
|---|---|
| A | `microservices/Mailer/Mailer.Api/mail-pickup/` |
| B | `deploy/local/mail-pickup/` |

Rejestracja → mail z linkiem potwierdzającym po ok. 2 s → klik → logowanie. Bez potwierdzenia logowanie zwraca
`EmailNotConfirmed`. Rejestracja, „Nie pamiętasz hasła?” i ponowna wysyłka odpowiadają od razu; mail wysyła się w tle
i przyjdzie także wtedy, gdy Mailer albo ActionTokens chwilę nie działał.

### Prawdziwe maile na Gmaila

1. Konto Google: weryfikacja dwuetapowa, potem *Bezpieczeństwo → Hasła do aplikacji* → nowe hasło (16 znaków).
2. `MailboxConfiguration` Mailera:
   ```json
   "Host": "smtp.gmail.com", "Port": 587,
   "Login": "adres@gmail.com", "Password": "<hasło do aplikacji>",
   "SenderAddress": "adres@gmail.com", "PickupDirectory": ""
   ```
   Puste `PickupDirectory` = wysyłka przez SMTP.
   - B: w `deploy/local/config/mailer/appsettings.json` (poza gitem), potem `docker compose --profile apps restart mailer`.
   - A: **nie** w `appsettings.Development.json` (jest w gicie), tylko
     `dotnet user-secrets set "MailboxConfiguration:Password" "<hasło>" --project microservices/Mailer/Mailer.Api`
     (tak samo `Host`, `Login`, `SenderAddress`; `PickupDirectory` ustaw na pusty tekst).
3. Gmail wysyła zawsze z adresu konta, limit ok. 500 maili dziennie.

## Gdy coś nie działa

- **Port zajęty / serwis nie startuje:** działa drugi wariant. `docker compose --profile apps down` albo zatrzymaj `Backend` w Riderze.
- **Brak maila:** sprawdź katalog z tabeli wyżej, potem panel RabbitMQ (kolejki `*_error`) i log Mailera.
- **Logowanie bez efektu:** ciasteczko `token` jest `Secure`; przeglądarka akceptuje je tylko na `localhost`, nie na `127.0.0.1` ani IP.
- **Czysta baza od zera:** `docker compose down -v` w `deploy/local` (usuwa wolumeny Postgresa i RabbitMQ), potem `docker compose up -d`.
- **Rider nie widzi konfiguracji `Backend`:** File → Reload All from Disk.

Wdrożenie na serwer: `deploy/README.md` (folder lokalny, poza gitem).
