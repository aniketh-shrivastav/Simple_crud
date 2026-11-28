const express = require("express");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.get("/tasks", async (req, res) => {
  const result = await db.query("SELECT * FROM tasks ORDER BY id ASC");
  res.json(result.rows);
});

app.get("/tasks/:id", async (req, res) => {
  const result = await db.query("SELECT * FROM tasks WHERE id = $1", [req.params.id]);
  if (result.rows.length === 0) return res.status(404).json({ error: "Task not found" });
  res.json(result.rows[0]);
});

app.post("/tasks", async (req, res) => {
  const { title } = req.body || {};
  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  const result = await db.query("INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING *", [title.trim(), false]);
  res.status(201).json(result.rows[0]);
});

app.put("/tasks/:id", async (req, res) => {
  const existing = await db.query("SELECT * FROM tasks WHERE id = $1", [req.params.id]);
  if (existing.rows.length === 0) return res.status(404).json({ error: "Task not found" });

  const { title, done } = req.body || {};
  const newTitle = title !== undefined ? title : existing.rows[0].title;
  const newDone = done !== undefined ? done : existing.rows[0].done;

  const result = await db.query("UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *", [newTitle, newDone, req.params.id]);
  res.json(result.rows[0]);
});

app.delete("/tasks/:id", async (req, res) => {
  const result = await db.query("DELETE FROM tasks WHERE id = $1 RETURNING id", [req.params.id]);
  if (result.rows.length === 0) return res.status(404).json({ error: "Task not found" });
  res.status(204).send();
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`AI version listening on port ${PORT}`);
  });
}

module.exports = app;
