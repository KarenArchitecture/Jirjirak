# Jirjirak Studio

Monorepo for the Jirjirak website.

- `frontend/`: existing React + TypeScript + Vite application.
- `backend/`: ASP.NET Core 10 Clean Architecture foundation.
- `db`: PostgreSQL 17 container.
- `compose.yaml`: local development stack with hot reload.
- `compose.production.yaml`: production-oriented stack.

## Prerequisites

For the one-command Docker workflow:

- Git
- Docker Desktop with the Docker Compose plugin enabled
- Windows users: Docker Desktop running with the WSL 2 backend

You do **not** need Node.js, .NET SDK, Visual Studio, VS Code, or a local PostgreSQL installation just to run the Dockerized application.

## First run on a new machine

```powershell
git clone --branch jirjirak-overhaul https://github.com/KarenArchitecture/Jirjirak.git
cd Jirjirak

Copy-Item .env.example .env

docker compose up --build -d
```

Wait for the containers to start, then open:

- Website: http://localhost:3000
- API health check: http://localhost:8080/api/health
- OpenAPI document (Development): http://localhost:8080/openapi/v1.json

The website is served by Vite in development mode. Requests under `/api` are proxied to ASP.NET Core.

## Useful Docker commands

```powershell
# Start or rebuild the full development stack
docker compose up --build -d

# Follow all logs
docker compose logs -f

# Follow only API logs
docker compose logs -f api

# Follow only frontend logs
docker compose logs -f frontend

# Stop containers; database data remains in its volume
docker compose down

# Stop containers AND delete the PostgreSQL data volume (destructive)
docker compose down -v
```

## Production-style local run

Set a strong `POSTGRES_PASSWORD` in the root `.env` file, then run:

```powershell
docker compose -f compose.production.yaml up --build -d
```

Open http://localhost (or the value configured by `HTTP_PORT`).

The production frontend is served by Nginx. Nginx serves the SPA and reverse-proxies `/api/*` requests to the API container.

## Development with Visual Studio and VS Code

You can still use each IDE natively.

1. Start only PostgreSQL:

   ```powershell
   docker compose up -d db
   ```

2. Open `backend/Jirjirak.sln` in Visual Studio and run `Jirjirak.Api`.
   - The Development connection string points to `localhost:5432`.
   - The API listens on `http://localhost:8080`.

3. Open `frontend/` in VS Code:

   ```powershell
   npm install
   npm run dev
   ```

4. Open http://localhost:3000.

Vite proxies `/api` requests to `http://localhost:8080` by default. For a different API address, set `API_PROXY_TARGET` before starting Vite.

## Backend architecture

```text
backend/
├── Jirjirak.sln
└── src/
    ├── Jirjirak.Api/
    ├── Jirjirak.Application/
    ├── Jirjirak.Domain/
    └── Jirjirak.Infrastructure/
```

Dependency direction:

- `Domain`: core domain model; no infrastructure dependency.
- `Application`: use cases and application contracts; references Domain.
- `Infrastructure`: EF Core, Npgsql and external implementations; references Application and Domain.
- `Api`: HTTP entry point and dependency composition.

Domain entities live under `Jirjirak.Domain/Entities`. The Application layer owns repository contracts and use cases. Infrastructure implements those contracts under `Persistence/Repositories`, with EF mappings under `Persistence/Configurations`. API controllers validate HTTP inputs and delegate to Application services.

## Database

PostgreSQL 17 runs as an official Docker image. Its data is stored in the named `postgres_data` volume and survives normal `docker compose down`.

There is one EF Core context, `Jirjirak.Infrastructure/Persistence/AppDbContext.cs`. It maps `projects`, `ServiceCategories`, `ProjectRequests`, and `ProjectRequestServices` in the same database. At startup, Infrastructure applies the additive SQL scripts under `Persistence/Schema` in a single transaction. The scripts provision empty databases and retain existing rows, including customized service categories. They also add the nullable mobile column to older databases. This branch uses SQL for schema changes, so changes to EF mappings that affect storage need a corresponding schema update.

To connect from a local database client during development:

- Host: `localhost`
- Port: value of `POSTGRES_PORT` (default `14003`)
- Database: value of `POSTGRES_DB` (default `jirjirak`)
- Username: value of `POSTGRES_USER` (default `jirjirak`)
- Password: value of `POSTGRES_PASSWORD` in `.env`

Do not commit `.env` or production credentials.

## Project admin panel

The first content module is the project portfolio. Open `http://localhost:3000/admin` in development; it opens directly without a login screen. The temporary Development API allows project management without authentication. This is not production authentication.

Project records include bilingual title, category and description, image URL, project link, client, year, accent color, technology tags, metrics, publication state and display order. Published records are served by `GET /api/projects`. In Development, admin endpoints are temporarily open; outside Development, they still require `X-Admin-Key` configured through `ADMIN_API_KEY`. A proper login and authorization system must be added before exposing the admin panel in production.

Project images can be uploaded as JPG, PNG or WebP files up to 10 MB. Development uploads are saved under the ignored local API `wwwroot/uploads` folder. Production uploads are stored in the named `uploads_data` Docker volume and exposed through `/uploads/`.

The project identifier is a URL slug (for example, `menro`), not a domain name; do not append `.ir`. It must be unique and contain lowercase English letters, numbers and hyphens. A public project-detail route is not part of the current implementation yet.

The production Compose file requires `POSTGRES_PASSWORD` and `ADMIN_API_KEY` in `.env`.
