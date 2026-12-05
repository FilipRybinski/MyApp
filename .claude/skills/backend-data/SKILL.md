---
name: backend-data
description: Data layer of the MyApp backend - EF Core 11 with Npgsql/Postgres, entities, IEntityTypeConfiguration, repositories, queries (AsNoTracking, projections, ExecuteUpdate/ExecuteDelete), migrations with dotnet ef, backfills and checking Up/Down on real rows. Use when adding or changing an entity, column, index, relation, repository method or migration.
---

# Backend data (EF Core + Postgres)

Each service has its own database (`MyAppX` in dev) and DbContext in `X.Infrastructure/DAL/Context`. The schema is applied at start-up by `DatabaseInitializer` (`MigrateAsync`), so a migration that fails stops the service.

## Model

- Entity in `X.Core/Entities` (rules in `backend-architecture`: private setters, constructor with every required value, Guid v7). No EF attributes on entities.
- Mapping in `X.Infrastructure/DAL/Configurations/XConfiguration.cs` (`internal sealed`, `IEntityTypeConfiguration<T>`): keys, `ValueGeneratedNever()` for code-generated ids, unique indexes for every uniqueness rule (they are the real guard against concurrent duplicates), `HasMaxLength` on bounded strings, `OnDelete(Restrict)` unless the child truly dies with the parent (`Cascade` for 1–1 owned data like `UserPreferences`).
- Closed value sets stored as text with a CHECK constraint, parsed into enums at the edge.
- All times are UTC `timestamp without time zone` filled from `TimeProvider`.

## Repositories

Interface in `X.Core/Repositories`, implementation `internal sealed PostgresXRepository` in `DAL/Repositories`.

- Reads: `AsNoTracking()` and project to the DTO (`Select(u => new XDto(...))`); never load the password hash or other columns the caller does not need.
- Writes of a few columns: `ExecuteUpdateAsync` / `ExecuteDeleteAsync` (one statement, atomic, no tracking). Use a tracked entity only when its methods enforce the rules of the change.
- Unique violations: catch `DbUpdateException` with `PostgresException { SqlState: PostgresErrorCodes.UniqueViolation }` and throw a domain `CustomException`.
- Every method takes `CancellationToken`. No `IQueryable` leaves the repository.

## Migrations

```bash
# run in microservices/X; tools 9.0.2 warn about runtime 11 — harmless
dotnet ef migrations add <PascalName> --project X.Infrastructure --startup-project X.Api --output-dir DAL/Migrations
dotnet ef database update <migrationId>   # id = file name without .cs, e.g. 20261205160549_AddUserPreferences (no leading _)
```

1. Generate, then **read the generated file**. EF writes the schema change only; add what it cannot know:
   - backfill of existing rows (`migrationBuilder.Sql(...)`) for a new required column or a new 1–1 row;
   - a `Down` that can run on a table with rows (restoring a unique column needs unique values, e.g. from another unique column);
   - a guard that stops with a clear message when data would violate a new constraint.
2. Comment in the migration *why* the backfill/guard is what it is.
3. Check on real rows (`backend-testing`, live): migrate to the previous id, insert rows in the old shape, then `Up` → check data → `Down` → `Up`. Done: all three succeed and the data is what you expect.
4. Production impact goes to PODSUMOWANIE "Do zrobienia": data checks to run before deploying (duplicates for a new unique index), defaults that change behaviour for existing users.

Never edit a migration that may already be applied anywhere (committed to `develop`); add a new one.
