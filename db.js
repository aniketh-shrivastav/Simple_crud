require("dotenv").config();
const { Pool } = require("pg");

const connectionString =
  process.env.DATABASE_URL || "postgres://postgres:dev@localhost:5432/tasks";

const pool = new Pool({
  connectionString
});

async function initDb() {
  let retries = 5;
  while (retries > 0) {
    try {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS tasks (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            done BOOLEAN NOT NULL DEFAULT false
          );
        `);

        const res = await client.query("SELECT COUNT(*) AS count FROM tasks");
        if (parseInt(res.rows[0].count, 10) === 0) {
          await client.query(
            "INSERT INTO tasks (title, done) VALUES ($1, $2), ($3, $4), ($5, $6)",
            [
              "Learn Express", false,
              "Build a CRUD API", false,
              "Test with Swagger UI", true
            ]
          );
        }
        return;
      } finally {
        client.release();
      }
    } catch (err) {
      retries -= 1;
      if (retries === 0) {
        console.error("Could not connect to PostgreSQL:", err.message);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
  }
}

const ready = initDb();

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  ready
};
