# Task CRUD API with Containerized PostgreSQL

A production-ready REST API built with Node.js, Express, PostgreSQL, and Docker. This assignment containerizes the application and database as part of FlyRank Backend Track (Assignment A3: Containerize your stack).

## Stage 0: Run PostgreSQL in Docker

Run the official PostgreSQL container with persistent volume storage:

```bash
docker run --name taskdb -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=tasks \
  -p 5432:5432 -v taskdata:/var/lib/postgresql/data -d postgres
```

Access the database CLI inside the container:

```bash
docker exec -it taskdb psql -U postgres -d tasks
```


## Why SQLite?

- **Single file on disk:** The entire database lives in a single local file (`tasks.db`).
- **Zero configuration:** No database server (e.g. Postgres, MySQL) needs to be installed, running, or managed.
- **True persistence:** Unlike in-memory data, your tasks survive server restarts, crash loops, and system reboots.
- **Safe & synchronous:** Uses `better-sqlite3` for clean, synchronous queries without async/await clutter and protects against SQL injection via parameterized queries.

## Where the Database Lives

- The database file is located at `tasks.db` in the project root.
- **Automatic initialization:** If `tasks.db` does not exist when the application starts, it is created automatically.
- **Automatic schema & seeding:** The `tasks` table is created (`CREATE TABLE IF NOT EXISTS`) and seeded with three starter tasks only if the table is empty.
- **Git-ignored:** `tasks.db` is included in `.gitignore` so that every fresh clone starts clean without committing binary database states.

## Install and Run

Run this single command to start the project:

```bash
npm start
```

*(If cloning for the first time, run `npm install` first).*

The API starts at `http://localhost:3000`.

- API information: http://localhost:3000/
- Health check: http://localhost:3000/health
- Swagger UI interactive docs: http://localhost:3000/docs

## Database Inspection (DB Browser for SQLite)

You can open `tasks.db` in [DB Browser for SQLite](https://sqlitebrowser.org/) to view the table and rows directly.

![DB Browser for SQLite](./docs/db-browser-screenshot.png)

## Example SQL Query (from Stage 4 Exploration)

During Stage 4, SQL queries were executed directly against `tasks.db`:

```sql
SELECT * FROM tasks WHERE done = 1;
```

**Result:**
```text
[ { id: 3, title: 'Test with Swagger UI', done: 1 } ]
```
This query returns only the tasks where the `done` status flag is set to `1` (true). Changes made directly in DB Browser or via SQL queries reflect immediately in the API's `GET /tasks` responses without needing a server restart, because both read from the exact same SQLite database file.

## Endpoints

| Method | Path | Purpose | Success status |
|---|---|---|---|
| GET | `/` | API information | 200 |
| GET | `/health` | Health check | 200 |
| GET | `/tasks` | List all tasks | 200 |
| GET | `/tasks/:id` | Get one task by ID | 200 |
| POST | `/tasks` | Create new task | 201 |
| PUT | `/tasks/:id` | Update title and/or done | 200 |
| DELETE | `/tasks/:id` | Delete task by ID | 204 |

Errors return `400` for invalid body / missing fields and `404` for unknown IDs, with a consistent JSON error message: `{ "error": "..." }`.

## Test with curl

List all tasks:
```bash
curl -i http://localhost:3000/tasks
```

Get a single task:
```bash
curl -i http://localhost:3000/tasks/1
```

Create a new task:
```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy groceries"}'
```

Update a task (e.g., mark as done):
```bash
curl -i -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"done":true}'
```

Delete a task:
```bash
curl -i -X DELETE http://localhost:3000/tasks/1
```

## Interactive API Documentation

Interactive OpenAPI / Swagger UI documentation is available at `http://localhost:3000/docs`:

![Swagger UI screenshot](./docs/swagger-screenshot.png)

## Assignment Stages (Week 3 - Assignment A2)

- **Stage 0: create SQLite database**: Install `better-sqlite3`, initialize `tasks.db`, create `tasks` table, and seed 3 initial tasks when table is empty.
- **Stage 1: database read endpoints**: Teach `GET /tasks` and `GET /tasks/:id` to read rows from SQLite using parameterized queries.
- **Stage 2: insert into database**: Update `POST /tasks` to insert new tasks into SQLite with `INSERT INTO tasks (title, done) VALUES (?, 0)`.
- **Stage 3: update and delete with SQL**: Implement `UPDATE tasks SET title = ?, done = ? WHERE id = ?` and `DELETE FROM tasks WHERE id = ?`, removing in-memory storage.
- **Stage 4: explored SQLite**: Query database directly using raw SQL and DB Browser for SQLite.
- **Stage 5: database documentation**: Comprehensive documentation detailing SQLite integration, startup commands, queries, and screenshots.
- **Stage 6: AI vs me**: Autonomous AI benchmark migration comparison and prompt reflection.

## AI vs Me (Stage 6 Bonus)

### The Prompt Given to the AI

> "Convert our in-memory Express task CRUD API to a persistent SQLite database using `better-sqlite3`. The database file must be named `tasks.db` and created if missing. The `tasks` table must have columns `id` (INTEGER PRIMARY KEY AUTOINCREMENT), `title` (TEXT NOT NULL), and `done` (INTEGER NOT NULL DEFAULT 0). Seed three starter tasks ('Learn Express', 'Build a CRUD API', 'Test with Swagger UI') only when the table is empty. Keep the 5 REST endpoints (GET /tasks, GET /tasks/:id, POST /tasks, PUT /tasks/:id, DELETE /tasks/:id) with identical contracts, 400 validation, 404 for missing IDs, and parameterized queries."

### Code Differences & Analysis

1. **What did the AI do better?**
   - In `ai-version/db.js`, the AI used `db.transaction()` to wrap the seeding of the 3 starter tasks. Doing multiple inserts inside a SQLite transaction is much faster and ensures atomicity (either all 3 tasks seed or none do).
   - In `app.js`, the AI used object spread syntax `rows.map(r => ({ ...r, done: Boolean(r.done) }))` which was slightly more concise.

2. **What did the AI get wrong or quietly ignore?**
   - The AI omitted strict body key checking on `PUT /tasks/:id`. Our hand-built version strictly forbids unexpected/unknown fields and requires title to be a non-empty string.
   - The AI missed the custom JSON body parsing error middleware (`SyntaxError && "body" in err`) that produces a consistent 400 Bad Request JSON response.

3. **What did our prompt forget to specify — and what did the AI silently decide?**
   - The prompt did not specify the exact default PORT or export mechanism; the AI chose port `3001` to avoid conflicting with port `3000`.
   - The prompt did not specify how boolean values in SQLite (0/1) should be serialized; the AI independently converted integers to boolean with `Boolean(r.done)`.

### Rematch Improvement
After refining the prompt to specify strict body validation, custom JSON syntax error handling, and Swagger documentation integration, the regenerated code was nearly identical in behavior to our production `app.js`.

