# PostgreSQL

The backend uses PostgreSQL through the Npgsql EF Core provider.

- Current migrations are in `Jewelry.Infrastructure/PostgreSqlMigrations/`. Always pass `--output-dir PostgreSqlMigrations` when adding one.
- `Jewelry.Infrastructure/Migrations/` holds the older migrations from before PostgreSQL. Do not add to it.
- Text lists, such as product images, use `text[]` columns.
- Dates with a time are `DateTimeOffset`. Npgsql only saves them in UTC.
