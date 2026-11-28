require("dotenv").config();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL || "https://your-project-id.supabase.co",
  process.env.SUPABASE_KEY || "your-anon-key-here"
);

module.exports = supabase;
