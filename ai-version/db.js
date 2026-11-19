const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "tasks.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0
  )
`);

const count = db.prepare("SELECT COUNT(*) AS count FROM tasks").get().count;
if (count === 0) {
  const insert = db.prepare("INSERT INTO tasks (title, done) VALUES (@title, @done)");
  const insertMany = db.transaction((tasks) => {
    for (const task of tasks) insert.run(task);
  });
  insertMany([
    { title: "Learn Express", done: 0 },
    { title: "Build a CRUD API", done: 0 },
    { title: "Test with Swagger UI", done: 1 }
  ]);
}

module.exports = db;

