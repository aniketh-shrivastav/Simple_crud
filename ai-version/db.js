const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgres://postgres:dev@localhost:5432/tasks"
});

async function init() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        done BOOLEAN DEFAULT false
      );
    `);
    const check = await pool.query("SELECT COUNT(*) FROM tasks;");
    if (parseInt(check.rows[0].count, 10) === 0) {
      await pool.query(`
        INSERT INTO tasks (title, done) VALUES 
          ('Learn Express', false),
          ('Build a CRUD API', false),
          ('Test with Swagger UI', true);
      `);
    }
  } catch (err) {
    console.error("AI DB init error:", err.message);
  }
}

init();

module.exports = {
  query: (text, params) => pool.query(text, params)
};
