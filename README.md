# Task CRUD API with SQLite Persistence

A production-ready, beginner-friendly REST API built with Node.js, Express, better-sqlite3, and Swagger UI. This assignment moves in-memory CRUD storage to a persistent SQLite database as part of FlyRank Backend Track Week 3 (Assignment A2).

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
