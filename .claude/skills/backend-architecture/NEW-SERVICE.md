# New service checklist

Copy the structure of Notification, then rename. Each line ends when the item exists and builds.

1. **Projects** `microservices/X/X.{Api,Application,Core,Infrastructure}` (+ `X.Contracts` if others call it), `net11.0`, `<Nullable>enable</Nullable>`, references as in the layer table of `SKILL.md`; all added to `MyApp.sln` in a solution folder `X`. `dotnet sln add` can create a second root folder `X` next to `microservices/`: after adding, check that every new project's `NestedProjects` entry points at the existing `X` folder and delete any duplicate folder.
2. **Test project** `microservices-tests/MyApp.X.Tests.Unit` (xunit, copy a csproj from Notification tests), added to the solution.
3. **Program.cs**: `AddSharedConfiguration`, `AddXApplication()`, `AddXInfrastructure(configuration)`, `AddControllers()`, `UseSharedInfrastructure()`.
4. **Infrastructure `Extensions`**: options, `AddPostgres` (`RegisterPostgres<XDbContext>` + `DatabaseInitializer` that migrates on start and whose `StopAsync` does not throw), `AddSharedInfrastructure`, `AddMessages(XMessages.ResourceManager)`.
5. **Resources** `X.Core/Resources/XMessages.resx` + `.pl.resx` + `XMessages.Designer.cs` (`backend-api`).
6. **Initial migration** (`backend-data`); dev database `MyAppX` in `appsettings.Development.json`.
7. **Ports**: free dev port in `launchSettings.json` (http profile); add it to `sharedSettings.Development.json` routes and the Gateway cluster when reachable from there; update the port list in `SKILL.md`.
8. **Gateway**: route `X/{**catch-all}` + cluster in `appsettings.json` and `appsettings.Development.json` when the browser calls it; frontend `apps/web/proxy.conf.json` entry goes to HANDOFF as a frontend item.
9. **Dockerfile** copied from Notification (paths renamed); `docker build -f microservices/X/X.Api/Dockerfile .` from the repo root passes.
10. **CI**: new matrix entry in `.github/workflows/publish-services.yml` (`name`, `dockerPath`, `settingsPath`, `settings_secret: X_SETTINGS`); PODSUMOWANIE "Do zrobienia": create the `X_SETTINGS` secret, production database, deploy entry.
11. **Docs**: service row in the table of `SKILL.md` and in PODSUMOWANIE § 2.
