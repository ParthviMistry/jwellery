# Backend Architecture

The backend is a separate git repository next to this one: `../Regnor-Backend`. It is an ASP.NET Core Web API on .NET 10 with Entity Framework Core and PostgreSQL.

It follows Clean Architecture:

| Project | Holds |
|---|---|
| `Jewelry.Domain` | entities, DTOs, interfaces, enums, exceptions |
| `Jewelry.Application` | shared response types |
| `Jewelry.Infrastructure` | DbContext, migrations, repositories, services |
| `Jewelry.API` | controllers, error handling, startup |

Before changing it, read `../Regnor-Backend/AGENTS.md`. Rules for each feature are in `../Regnor-Backend/src/SkillFiles/`, and purchasing is described in `../Regnor-Backend/docs/purchasing.md`.

The API has no authentication or authorization yet. Every endpoint is open.
