# Database Rules

- Change the database only through EF Core migrations in the backend. See `../Regnor-Backend/AGENTS.md` for the commands.
- Entities inherit `Audit`, which adds an `int` ID, created/updated/deleted details and `IsDeleted`.
- Deleting is usually a soft delete: `Audit.Delete()` sets `IsDeleted`, and query filters hide those rows.
- In development, starting the API applies pending migrations automatically. On other environments, apply them yourself after a backup.
- Do not assume a table or field exists because the frontend shows it. Check the entity first.
