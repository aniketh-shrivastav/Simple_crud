# Task CRUD API (Containerized PostgreSQL Stack)

A production-ready REST API built with Node.js, Express, PostgreSQL, Docker, and Docker Compose. This repository demonstrates how to take a CRUD API and run it against a real PostgreSQL database inside a Docker container, with zero host setup required.

## One Command to Run Everything

To start both the API server and the PostgreSQL database container:

```bash
docker compose up
```

*(To run detached in background: `docker compose up -d`)*

Once started:
- API is running at: `http://localhost:3000`
- Swagger UI documentation: `http://localhost:3000/docs`
- Health check: `http://localhost:3000/health`
- Database runs on port: `5432`

To shut down the stack while keeping data safe in the persistent volume:

```bash
docker compose down
```

## Environment Variables

Copy `.env.example` to `.env` before running locally outside Docker:

```bash
cp .env.example .env
```

| Variable | Description | Default / Example Value |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgres://postgres:dev@localhost:5432/tasks` (local) or `postgres://postgres:dev@db:5432/tasks` (docker) |
| `PORT` | API server port | `3000` |

> **Note:** `.env` is git-ignored to prevent leaking database passwords and secrets. `.env.example` is committed as a reference template.

## Database Verification (PostgreSQL in Docker)

Access the running database container with `psql` to view relations and query tasks:

```bash
docker exec -it taskdb psql -U postgres -d tasks
```

Inside `psql`:
```sql
\dt
SELECT * FROM tasks;
```

![PostgreSQL Database Screenshot](./docs/postgres-db-screenshot.png)

## Endpoints

| Method | Path | Purpose | Success Status |
|---|---|---|---|
| GET | `/` | API Information | 200 OK |
| GET | `/health` | Health Check | 200 OK |
| GET | `/tasks` | List all tasks | 200 OK |
| GET | `/tasks/:id` | Get single task | 200 OK |
| POST | `/tasks` | Create new task | 201 Created |
| PUT | `/tasks/:id` | Update title and/or done | 200 OK |
| DELETE | `/tasks/:id` | Delete task | 204 No Content |

Errors use `400 Bad Request` for invalid or missing body inputs, and `404 Not Found` for nonexistent task IDs, with a consistent JSON `{ "error": "..." }` response.

## Sample curl Output

List all tasks:

```bash
curl -i http://localhost:3000/tasks
```

Response:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 184

[
  {"id":1,"title":"Learn Express","done":false},
  {"id":2,"title":"Build a CRUD API","done":false},
  {"id":3,"title":"Test with Swagger UI","done":true}
]
```

Create a new task:

```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Dockerize full stack"}'
```

Response:
```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Content-Length: 54

{"id":4,"title":"Dockerize full stack","done":false}
```

## Interactive API Documentation

Visit `http://localhost:3000/docs` in your browser:

![Swagger UI screenshot](./docs/swagger-screenshot.png)

## Stages Completed (Week 1 - Assignment A3)

- **Stage 0: Postgres in Docker + gitignore**: Start containerized Postgres with persistent volume and configure `.gitignore`.
- **Stage 1: connect via .env and create table**: Connect using `DATABASE_URL` via `pg`, auto-create `tasks` table, and seed 3 starter tasks.
- **Stage 2: read from Postgres**: Implement parameterized reads for `GET /tasks` and `GET /tasks/:id`.
- **Stage 3: full CRUD on Postgres**: Implement parameterized `POST /tasks` (`RETURNING *`), `PUT /tasks/:id`, and `DELETE /tasks/:id`.
- **Stage 4: docker-compose the whole stack**: Create `Dockerfile` and `compose.yaml` with persistent volume `taskdata`.
- **Stage 5: one-command stack + docs**: Document single-command startup, `.env.example`, curl samples, and DB inspection.
- **Stage 6: AI vs me**: Autonomous AI rematch comparing containerized Docker + Postgres implementations.

## AI vs Me (Stage 6 Bonus)

### The Prompt Given to the AI

> "Containerize our Express task CRUD API with PostgreSQL. Use `pg` as the database driver and connect via `DATABASE_URL` from `.env`. Auto-create the `tasks` table with columns `id SERIAL PRIMARY KEY`, `title TEXT NOT NULL`, and `done BOOLEAN DEFAULT false`, and seed 3 starter tasks only when empty. Implement all 5 CRUD routes using parameterized queries (`$1`), keeping 400 and 404 error responses. Create a `Dockerfile` and a `compose.yaml` file defining `api` and `db` services with persistent volume storage for PostgreSQL so data survives a full restart."

### Code Differences & Analysis

1. **What did the AI do better?**
   - The AI generated a very concise multi-row SQL INSERT query: `INSERT INTO tasks (title, done) VALUES ('Learn Express', false), ('Build a CRUD API', false), ('Test with Swagger UI', true);` for seeding starter data.
   - The AI's `compose.yaml` configuration kept port mappings and service dependencies simple and functional.

2. **What did the AI get wrong or quietly ignore?**
   - In `app.js`, the AI omitted database connection retry logic: if PostgreSQL container took a few seconds to initialize, the AI app crashed immediately upon starting instead of retrying the connection.
   - The AI missed strict body validation on `PUT /tasks/:id` (allowing empty body or unexpected fields to bypass without a 400 Bad Request error).
   - The AI left out OpenAPI / Swagger UI integration in its quarantine version.

3. **What did our prompt forget to specify — and what did the AI silently decide?**
   - Our prompt did not specify the target port for quarantine; the AI defaulted to `3001` to prevent port collisions with the main app on `3000`.
   - The prompt did not specify `.dockerignore`; the AI omitted `.dockerignore`, which could lead to unwanted host `node_modules` being copied into the container build context.

