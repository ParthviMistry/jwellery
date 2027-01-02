# Database Architecture

The database is PostgreSQL, accessed only by the backend through Entity Framework Core. The frontend never connects to it.

- Entities: `../Regnor-Backend/src/Jewelry.Domain/Entites/`
- DbContext: `../Regnor-Backend/src/Jewelry.Infrastructure/Data/JewelryDbContext.cs`
- Migrations: `../Regnor-Backend/src/Jewelry.Infrastructure/PostgreSqlMigrations/`

Uploaded images are files on the backend's disk. The database stores only their path. See `../Regnor-Backend/src/SkillFiles/14-Image-Upload.md`.

See `.ai/database/` for the rules.
