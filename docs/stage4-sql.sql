-- Stage 4: SQL Queries run by hand against tasks.db

-- 1. List every task
SELECT * FROM tasks;
-- Returns all tasks currently in the database table with columns id, title, done.

-- 2. Select only completed tasks
SELECT * FROM tasks WHERE done = 1;
-- Returns only rows where done flag is 1 (true), e.g. "Test with Swagger UI".

-- 3. Count total number of tasks
SELECT COUNT(*) AS total_tasks FROM tasks;
-- Returns a single scalar row with the count of rows currently in the tasks table.

-- 4. Mark every task as completed
UPDATE tasks SET done = 1;
-- Sets done = 1 for all rows in tasks table. Calling GET /tasks immediately reflects all tasks done: true.

-- 5. Delete all completed tasks
DELETE FROM tasks WHERE done = 1;
-- Deletes rows where done = 1. Immediate GET /tasks shows only unfinished tasks remain.
