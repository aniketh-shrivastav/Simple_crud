const express = require("express");
const supabase = require("./supabase");
const authMiddleware = require("./authMiddleware");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.post("/auth/signup", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Missing email or password" });

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data.user);
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Missing email or password" });

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return res.status(401).json({ error: "Invalid login credentials" });
  res.status(200).json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
});

app.get("/public/info", (req, res) => {
  res.json({ message: "Welcome stranger! This info is public." });
});

app.get("/protected/profile", authMiddleware, (req, res) => {
  res.json({ id: req.user.id, email: req.user.email, created_at: req.user.created_at });
});

app.post("/auth/logout", authMiddleware, async (req, res) => {
  await supabase.auth.signOut();
  res.status(204).send();
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`AI Auth server listening on port ${PORT}`);
  });
}

module.exports = app;
