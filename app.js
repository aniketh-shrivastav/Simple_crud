const express = require("express");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./openapi.json");
const db = require("./db");
const supabase = require("./supabase");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Stage 1: API information and health check.
app.get("/", (req, res) => {
  res.status(200).json({
    name: "Task API",
    version: "1.0.0",
    endpoints: [
      "GET /tasks",
      "GET /tasks/:id",
      "POST /tasks",
      "PUT /tasks/:id",
      "DELETE /tasks/:id"
    ]
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Stage 1 (Auth): Sign Up & Log In
app.post("/auth/signup", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== "string" || !email.trim() || !password || typeof password !== "string" || !password.trim()) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: password.trim()
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({
      message: "User created successfully",
      user: data.user
    });
  } catch (err) {
    next(err);
  }
});

app.post("/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== "string" || !email.trim() || !password || typeof password !== "string" || !password.trim()) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim()
    });

    if (error) {
      return res.status(401).json({ error: "Invalid login credentials" });
    }

    return res.status(200).json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      token_type: data.session.token_type || "bearer",
      user: data.user
    });
  } catch (err) {
    next(err);
  }
});

// Stage 2 (Auth): Public and Unverified Protected Routes
app.get("/public/info", (req, res) => {
  res.status(200).json({ message: "Welcome stranger! This info is public." });
});

app.get("/protected/profile", async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access token required" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ error: "Access token required" });
    }

    const { data: { user } = {}, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    return res.status(200).json({
      id: user.id,
      email: user.email,
      created_at: user.created_at
    });
  } catch (err) {
    next(err);
  }
});

// Stage 2: read all tasks and one task.
app.get("/tasks", async (req, res, next) => {
  try {
    const result = await db.query("SELECT * FROM tasks ORDER BY id ASC");
    const taskList = result.rows.map((task) => ({
      id: task.id,
      title: task.title,
      done: Boolean(task.done)
    }));
    res.status(200).json(taskList);
  } catch (err) {
    next(err);
  }
});

app.get("/tasks/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query("SELECT * FROM tasks WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    const row = result.rows[0];
    return res.status(200).json({ id: row.id, title: row.title, done: Boolean(row.done) });
  } catch (err) {
    next(err);
  }
});

// Stage 3: create a task with validation.
app.post("/tasks", async (req, res, next) => {
  try {
    const { title } = req.body || {};

    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "title is required and must be a non-empty string" });
    }

    const result = await db.query(
      "INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING *",
      [title.trim(), false]
    );
    const task = result.rows[0];
    return res.status(201).json({ id: task.id, title: task.title, done: Boolean(task.done) });
  } catch (err) {
    next(err);
  }
});

// Stage 4: update a task and delete a task.
app.put("/tasks/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.query("SELECT * FROM tasks WHERE id = $1", [id]);

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    const body = req.body || {};
    const allowedKeys = ["title", "done"];
    const keys = Object.keys(body);

    if (keys.length === 0 || keys.some((key) => !allowedKeys.includes(key))) {
      return res.status(400).json({ error: "Provide title and/or done; no unknown fields are allowed" });
    }

    if ("title" in body && (typeof body.title !== "string" || body.title.trim() === "")) {
      return res.status(400).json({ error: "title must be a non-empty string" });
    }

    if ("done" in body && typeof body.done !== "boolean") {
      return res.status(400).json({ error: "done must be a boolean" });
    }

    const current = existing.rows[0];
    const newTitle = "title" in body ? body.title.trim() : current.title;
    const newDone = "done" in body ? body.done : current.done;

    const result = await db.query(
      "UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *",
      [newTitle, newDone, id]
    );
    const updated = result.rows[0];
    return res.status(200).json({ id: updated.id, title: updated.title, done: Boolean(updated.done) });
  } catch (err) {
    next(err);
  }
});

app.delete("/tasks/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query("DELETE FROM tasks WHERE id = $1 RETURNING id", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// Stage 5: interactive API documentation.
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

// JSON parse errors should return a consistent 400 response.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON request body" });
  }
  return next(err);
});

app.listen(PORT, () => {
  console.log(`Server running and connected to Supabase at http://localhost:${PORT}`);
  console.log(`Swagger UI available at http://localhost:${PORT}/docs`);
});
