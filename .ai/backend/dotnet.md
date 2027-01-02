# .NET Backend

Requires the .NET 10 SDK and PostgreSQL. Run these from `../Regnor-Backend`:

```powershell
dotnet build .\JewelryERP.slnx
dotnet run --project .\src\Jewelry.API\Jewelry.API.csproj
```

- The API listens on `http://localhost:5284`.
- The connection string is `ConnectionStrings:connStr`. Set `ConnectionStrings__connStr` to override it. Do not commit credentials.
- Code changes need a restart. Stop the running API before building, because it locks the build files.
- There is no automated test project.

Follow `../Regnor-Backend/AGENTS.md` for project layout and the steps to add a feature.
